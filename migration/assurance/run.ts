/**
 * Durable migration assurance run — stages persist to disk; crash/resume
 * uses real process boundaries via the crash worker.
 */
import { createHash, randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import path from "node:path";
import {
  createHybridKeyring,
  decryptHybrid,
  type HybridEnvelope,
  type HybridKeyring,
  utf8Encode,
} from "../../core/crypto";
import { assertNoSecretLeak } from "../../core/crypto/keyring-seal";
import {
  createDefaultPolicy,
  enforceNegotiation,
} from "../../core/policy-engine";
import {
  migrateLegacyBlob,
  sealLegacyRsaDemo,
  type LegacyRsaBlob,
} from "../execution";
import {
  createMigrationCheckpoint,
  restoreFromCheckpoint,
  type MigrationCheckpoint,
  type RollbackRestoreResult,
} from "../rollback";
import {
  buildEvidenceDraft,
  buildStateDigests,
  keyringPublicFingerprint,
  sha256Canonical,
  verifyEvidenceBinding,
} from "./evidence";
import {
  AssuranceCrashSignal,
  AssuranceDowngradeRejectedError,
  AssuranceProviderOutageError,
  checkProviderAvailable,
  rejectWeakerFallback,
  shouldCrashAfter,
  type ProviderOutageFlags,
} from "./faults";
import {
  buildManifest,
  createAssuranceRunDir,
  readCheckpoint,
  readEvidence,
  readManifest,
  readPrivateKeyring,
  writeCheckpoint,
  writeEvidence,
  writePrivateKeyring,
} from "./store";
import type {
  AssuranceOperationEvidence,
  AssurancePolicySnapshot,
  AssuranceProviderSnapshot,
  AssuranceRunManifest,
  AssuranceStage,
} from "./types";
import { PACKAGE_VERSION_PIN } from "./types";

const WORKER_EXIT_CRASH = 77;

export interface AssuranceRunOptions {
  root?: string;
  runId?: string;
  operationId?: string;
  plaintext?: string;
  /** Persist then throw/exit after this stage completes. */
  crashAfterStage?: AssuranceStage | null;
  providerOutage?: Partial<ProviderOutageFlags>;
  /** Attempt ML-KEM → RSA negotiation (must be rejected). */
  attemptWeakerFallback?: boolean;
  /** Resume an existing durable store after process failure. */
  resume?: boolean;
  storePath?: string;
  keyring?: HybridKeyring;
  actor?: string;
  /**
   * When true (crash worker), throw AssuranceCrashSignal so the process
   * can exit with WORKER_EXIT_CRASH. Parent tests use processCrash instead.
   */
  workerMode?: boolean;
}

export interface AssuranceRunResult {
  storePath: string;
  runId: string;
  operationId: string;
  status: AssuranceOperationEvidence["status"];
  evidence: AssuranceOperationEvidence;
  manifest: AssuranceRunManifest;
  stagesCompleted: AssuranceStage[];
  rollback?: RollbackRestoreResult;
  crashSignal?: AssuranceStage;
  providerOutageDetail?: string;
  downgradeRejected?: string;
}

interface WorkingState {
  storePath: string;
  runId: string;
  operationId: string;
  createdAt: string;
  plaintext: string;
  keyring: HybridKeyring;
  legacy: LegacyRsaBlob | null;
  envelope: HybridEnvelope | null;
  checkpoint: MigrationCheckpoint | null;
  stagesCompleted: AssuranceStage[];
  crashAfterStage: AssuranceStage | null;
  outage: ProviderOutageFlags;
  workerMode: boolean;
  actor: string;
}

function outageFlags(
  partial?: Partial<ProviderOutageFlags>,
): ProviderOutageFlags {
  return {
    beforeExecution: partial?.beforeExecution ?? false,
    duringExecution: partial?.duringExecution ?? false,
  };
}

function policySnapshot(
  negotiated: string,
  negotiationOk: boolean,
): AssurancePolicySnapshot {
  const policy = createDefaultPolicy();
  const snap = {
    policyVersion: "default-0.1.0",
    allowExplicitDowngrade: false as const,
    allowSilentDowngrade: false as const,
    requestedAlgorithm: "ML-KEM-768",
    negotiatedAlgorithm: negotiated,
    negotiationOk,
    fingerprint: "",
  };
  snap.fingerprint = sha256Canonical({
    ...snap,
    fingerprint: undefined,
    minKem: policy.minKem,
    minSignature: policy.minSignature,
  });
  return snap;
}

function providerSnapshot(keyring: HybridKeyring): AssuranceProviderSnapshot {
  return {
    providerId: keyring.providerId,
    keyringPublicFingerprint: keyringPublicFingerprint(keyring),
    keyringId: keyring.id,
    kemId: keyring.kemId,
    signatureId: keyring.signatureId,
  };
}

function persistEvidence(
  state: WorkingState,
  stage: AssuranceStage,
  status: AssuranceOperationEvidence["status"],
  result: string,
  outageDetail = "",
): AssuranceOperationEvidence {
  const evidence = buildEvidenceDraft({
    operationId: state.operationId,
    runId: state.runId,
    createdAt: state.createdAt,
    updatedAt: new Date().toISOString(),
    stage,
    status,
    policy: policySnapshot(
      state.keyring.kemId,
      status !== "failed" || !result.includes("downgrade"),
    ),
    provider: providerSnapshot(state.keyring),
    state: buildStateDigests({
      legacy: state.legacy ?? {
        ciphertext: "",
        padding: "oaep-sha256",
      },
      envelope: state.envelope,
      plaintext: state.plaintext,
    }),
    checkpointId: state.checkpoint?.id ?? null,
    storePath: state.storePath,
    crashAfterStage: state.crashAfterStage,
    providerOutage: {
      beforeExecution: state.outage.beforeExecution,
      duringExecution: state.outage.duringExecution,
      detail: outageDetail,
    },
    result,
  });
  assertNoSecretLeak(evidence);
  writeEvidence(state.storePath, evidence);
  const manifest = buildManifest({
    storePath: state.storePath,
    runId: state.runId,
    operationId: state.operationId,
    createdAt: state.createdAt,
    stagesCompleted: state.stagesCompleted,
    lastDurableStage: stage,
    status,
    evidenceContentSha256: evidence.contentSha256,
  });
  assertNoSecretLeak(manifest);
  return evidence;
}

function maybeCrash(state: WorkingState, stage: AssuranceStage): void {
  if (!shouldCrashAfter(state.crashAfterStage, stage)) return;
  persistEvidence(
    state,
    stage,
    "crashed",
    `Durable state written; intentional crash after ${stage}`,
  );
  if (state.workerMode) {
    // Worker exits with dedicated code so parent can distinguish crash.
    process.exitCode = WORKER_EXIT_CRASH;
    throw new AssuranceCrashSignal(stage);
  }
  throw new AssuranceCrashSignal(stage);
}

function markStage(state: WorkingState, stage: AssuranceStage): void {
  if (!state.stagesCompleted.includes(stage)) {
    state.stagesCompleted.push(stage);
  }
}

/**
 * Execute or resume a durable assurance migration in this process.
 */
export function runAssuranceMigration(
  options: AssuranceRunOptions = {},
): AssuranceRunResult {
  if (options.resume && options.storePath) {
    return resumeAssuranceRun(options.storePath, {
      crashAfterStage: options.crashAfterStage ?? null,
      workerMode: options.workerMode,
      actor: options.actor,
    });
  }

  // Worker reuses a parent-created store; otherwise create a fresh run directory.
  const created = options.storePath
    ? {
        runId: options.runId ?? path.basename(options.storePath),
        storePath: options.storePath,
      }
    : createAssuranceRunDir({
        root: options.root,
        runId: options.runId,
      });
  const { runId, storePath } = created;
  const operationId = options.operationId ?? randomUUID();
  const plaintext =
    options.plaintext ??
    `assurance-payload-${createHash("sha256").update(operationId).digest("hex").slice(0, 12)}`;
  const keyring =
    options.keyring ??
    (options.storePath ? readPrivateKeyring(storePath) : createHybridKeyring());
  writePrivateKeyring(storePath, keyring);

  const state: WorkingState = {
    storePath,
    runId,
    operationId,
    createdAt: new Date().toISOString(),
    plaintext,
    keyring,
    legacy: null,
    envelope: null,
    checkpoint: null,
    stagesCompleted: [],
    crashAfterStage: options.crashAfterStage ?? null,
    outage: outageFlags(options.providerOutage),
    workerMode: options.workerMode ?? false,
    actor: options.actor ?? "assurance-runner",
  };

  try {
    return executeStages(state, {
      attemptWeakerFallback: options.attemptWeakerFallback ?? false,
      fromStage: "init",
    });
  } catch (err) {
    return handleRunError(state, err);
  }
}

function executeStages(
  state: WorkingState,
  opts: { attemptWeakerFallback: boolean; fromStage: AssuranceStage },
): AssuranceRunResult {
  const startIdx = stageIndex(opts.fromStage);

  // --- init ---
  if (startIdx <= stageIndex("init")) {
    markStage(state, "init");
    persistEvidence(state, "init", "running", "Run directory and keyring sealed under private/");
    maybeCrash(state, "init");
  }

  // --- policy-check ---
  if (startIdx <= stageIndex("policy-check")) {
    checkProviderAvailable({
      providerId: state.keyring.providerId,
      outage: state.outage,
      phase: "before",
    });
    if (opts.attemptWeakerFallback) {
      rejectWeakerFallback();
    }
    const nego = enforceNegotiation(createDefaultPolicy(), {
      requested: "ML-KEM-768",
      negotiated: state.keyring.kemId,
      actor: state.actor,
      reason: "assurance-policy-check",
    });
    if (!nego.ok) {
      throw new AssuranceDowngradeRejectedError(nego.error);
    }
    markStage(state, "policy-check");
    persistEvidence(state, "policy-check", "running", "Policy negotiation accepted");
    maybeCrash(state, "policy-check");
  }

  // --- legacy-seal ---
  if (startIdx <= stageIndex("legacy-seal")) {
    state.legacy = sealLegacyRsaDemo(utf8Encode(state.plaintext), state.keyring);
    state.checkpoint = createMigrationCheckpoint({
      phaseBefore: "rsa-legacy",
      phaseAfter: "rsa-legacy",
      legacyBlob: state.legacy,
      plaintext: state.plaintext,
    });
    writeCheckpoint(state.storePath, state.checkpoint);
    markStage(state, "legacy-seal");
    persistEvidence(
      state,
      "legacy-seal",
      "running",
      "Legacy RSA blob sealed; pre-migration checkpoint durable",
    );
    maybeCrash(state, "legacy-seal");
  }

  // --- migrate-hybrid ---
  if (startIdx <= stageIndex("migrate-hybrid")) {
    checkProviderAvailable({
      providerId: state.keyring.providerId,
      outage: state.outage,
      phase: "during",
    });
    if (!state.legacy) {
      throw new Error("Cannot migrate without legacy blob");
    }
    const migrated = migrateLegacyBlob({
      legacy: state.legacy,
      keyring: state.keyring,
      targetPhase: "hybrid-dual",
      authorize: true,
      dryRun: false,
      actor: state.actor,
    });
    state.envelope = migrated.envelope ?? null;
    // Persist hybrid envelope into durable checkpoint before any crash point
    // so resume after process death can continue without in-memory state.
    state.checkpoint = createMigrationCheckpoint({
      phaseBefore: "rsa-legacy",
      phaseAfter: "hybrid-dual",
      legacyBlob: state.legacy,
      hybridEnvelope: state.envelope ?? undefined,
      plaintext: state.plaintext,
    });
    writeCheckpoint(state.storePath, state.checkpoint);
    markStage(state, "migrate-hybrid");
    persistEvidence(
      state,
      "migrate-hybrid",
      "running",
      migrated.job.detail,
    );
    maybeCrash(state, "migrate-hybrid");
  }

  // --- verify-forward ---
  if (startIdx <= stageIndex("verify-forward")) {
    if (!state.envelope) {
      throw new Error("Missing hybrid envelope for forward verify");
    }
    const recovered = decryptHybrid({
      envelope: state.envelope,
      keyring: state.keyring,
      prefer: "auto",
    });
    const ok = new TextDecoder().decode(recovered) === state.plaintext;
    if (!ok) {
      throw new Error("Forward decrypt mismatch");
    }
    markStage(state, "verify-forward");
    persistEvidence(
      state,
      "verify-forward",
      "running",
      "Hybrid envelope decrypts to expected plaintext hash",
    );
    maybeCrash(state, "verify-forward");
  }

  // --- checkpoint (post-migration) ---
  if (startIdx <= stageIndex("checkpoint")) {
    if (!state.legacy) throw new Error("Missing legacy for checkpoint");
    state.checkpoint = createMigrationCheckpoint({
      phaseBefore: "rsa-legacy",
      phaseAfter: "hybrid-dual",
      legacyBlob: state.legacy,
      hybridEnvelope: state.envelope ?? undefined,
      plaintext: state.plaintext,
    });
    writeCheckpoint(state.storePath, state.checkpoint);
    markStage(state, "checkpoint");
    persistEvidence(
      state,
      "checkpoint",
      "running",
      `Post-migration checkpoint ${state.checkpoint.id}`,
    );
    maybeCrash(state, "checkpoint");
  }

  // --- complete ---
  markStage(state, "complete");
  const evidence = persistEvidence(
    state,
    "complete",
    "completed",
    `Assurance migration completed under ${PACKAGE_VERSION_PIN}`,
  );
  const binding = verifyEvidenceBinding(evidence);
  if (!binding.ok) {
    throw new Error(`Evidence binding failed: ${binding.detail}`);
  }
  const manifest = readManifest(state.storePath);
  return {
    storePath: state.storePath,
    runId: state.runId,
    operationId: state.operationId,
    status: "completed",
    evidence,
    manifest,
    stagesCompleted: state.stagesCompleted,
  };
}

function stageIndex(stage: AssuranceStage): number {
  const order: AssuranceStage[] = [
    "init",
    "policy-check",
    "legacy-seal",
    "migrate-hybrid",
    "verify-forward",
    "checkpoint",
    "complete",
  ];
  const i = order.indexOf(stage);
  return i < 0 ? 0 : i;
}

function handleRunError(state: WorkingState, err: unknown): AssuranceRunResult {
  if (err instanceof AssuranceCrashSignal) {
    const evidence = readEvidence(state.storePath);
    const manifest = readManifest(state.storePath);
    return {
      storePath: state.storePath,
      runId: state.runId,
      operationId: state.operationId,
      status: "crashed",
      evidence,
      manifest,
      stagesCompleted: state.stagesCompleted,
      crashSignal: err.afterStage,
    };
  }
  if (err instanceof AssuranceProviderOutageError) {
    const evidence = persistEvidence(
      state,
      state.stagesCompleted.at(-1) ?? "init",
      "failed",
      err.message,
      err.message,
    );
    return {
      storePath: state.storePath,
      runId: state.runId,
      operationId: state.operationId,
      status: "failed",
      evidence,
      manifest: readManifest(state.storePath),
      stagesCompleted: state.stagesCompleted,
      providerOutageDetail: err.message,
    };
  }
  if (err instanceof AssuranceDowngradeRejectedError) {
    markStage(state, "policy-check");
    const evidence = persistEvidence(
      state,
      "policy-check",
      "failed",
      err.message,
    );
    return {
      storePath: state.storePath,
      runId: state.runId,
      operationId: state.operationId,
      status: "failed",
      evidence,
      manifest: readManifest(state.storePath),
      stagesCompleted: state.stagesCompleted,
      downgradeRejected: err.message,
    };
  }
  const message = err instanceof Error ? err.message : String(err);
  const evidence = persistEvidence(
    state,
    state.stagesCompleted.at(-1) ?? "failed",
    "failed",
    message,
  );
  return {
    storePath: state.storePath,
    runId: state.runId,
    operationId: state.operationId,
    status: "failed",
    evidence,
    manifest: readManifest(state.storePath),
    stagesCompleted: state.stagesCompleted,
  };
}

/**
 * Resume after process failure using only durable store contents.
 */
export function resumeAssuranceRun(
  storePath: string,
  options?: {
    crashAfterStage?: AssuranceStage | null;
    workerMode?: boolean;
    actor?: string;
  },
): AssuranceRunResult {
  const evidence = readEvidence(storePath);
  const checkpoint = readCheckpoint(storePath);
  const keyring = readPrivateKeyring(storePath);
  const last = evidence.stage;

  // Recover plaintext from durable checkpoint (never stored in evidence).
  if (!checkpoint) {
    throw new Error("Cannot resume: missing durable checkpoint");
  }
  const restored = restoreFromCheckpoint({ checkpoint, keyring });
  if (!restored.matchesCheckpoint) {
    throw new Error("Cannot resume: checkpoint plaintext hash mismatch");
  }

  const state: WorkingState = {
    storePath,
    runId: evidence.runId,
    operationId: evidence.operationId,
    createdAt: evidence.createdAt,
    plaintext: restored.plaintext,
    keyring,
    legacy: checkpoint.legacyBlob,
    envelope: checkpoint.hybridEnvelope ?? null,
    checkpoint,
    stagesCompleted: [...(readManifest(storePath).stagesCompleted ?? [])],
    crashAfterStage: options?.crashAfterStage ?? null,
    outage: {
      beforeExecution: false,
      duringExecution: false,
    },
    workerMode: options?.workerMode ?? false,
    actor: options?.actor ?? "assurance-resume",
  };

  // Next stage after last durable stage
  const next =
    last === "complete"
      ? "complete"
      : last === "crashed" || last === "failed" || last === "rolled-back"
        ? "init"
        : nextStage(last);

  try {
    if (last === "complete" && evidence.status === "completed") {
      return {
        storePath,
        runId: state.runId,
        operationId: state.operationId,
        status: "completed",
        evidence,
        manifest: readManifest(storePath),
        stagesCompleted: state.stagesCompleted,
      };
    }
    return executeStages(state, {
      attemptWeakerFallback: false,
      fromStage: evidence.status === "crashed" ? nextStage(last) : next,
    });
  } catch (err) {
    return handleRunError(state, err);
  }
}

function nextStage(stage: AssuranceStage): AssuranceStage {
  const order: AssuranceStage[] = [
    "init",
    "policy-check",
    "legacy-seal",
    "migrate-hybrid",
    "verify-forward",
    "checkpoint",
    "complete",
  ];
  const i = order.indexOf(stage);
  if (i < 0 || i >= order.length - 1) return "complete";
  return order[i + 1]!;
}

/**
 * Durable rollback after real failure — restore from on-disk checkpoint.
 */
export function rollbackAssuranceRun(storePath: string): AssuranceRunResult {
  const evidence = readEvidence(storePath);
  const checkpoint = readCheckpoint(storePath);
  if (!checkpoint) {
    throw new Error("No durable checkpoint to roll back");
  }
  const keyring = readPrivateKeyring(storePath);
  const restored = restoreFromCheckpoint({ checkpoint, keyring });
  if (!restored.matchesCheckpoint) {
    throw new Error("Rollback failed: plaintext hash mismatch");
  }

  const state: WorkingState = {
    storePath,
    runId: evidence.runId,
    operationId: evidence.operationId,
    createdAt: evidence.createdAt,
    plaintext: restored.plaintext,
    keyring,
    legacy: checkpoint.legacyBlob,
    envelope: null,
    checkpoint,
    stagesCompleted: [...readManifest(storePath).stagesCompleted, "rolled-back"],
    crashAfterStage: null,
    outage: { beforeExecution: false, duringExecution: false },
    workerMode: false,
    actor: "assurance-rollback",
  };
  const rolled = persistEvidence(
    state,
    "rolled-back",
    "rolled-back",
    `Rolled back via durable checkpoint ${checkpoint.id}; recoveredFrom=${restored.recoveredFrom}`,
  );
  return {
    storePath,
    runId: state.runId,
    operationId: state.operationId,
    status: "rolled-back",
    evidence: rolled,
    manifest: readManifest(storePath),
    stagesCompleted: state.stagesCompleted,
    rollback: restored,
  };
}

/**
 * Crash injection across a real child process boundary, then resume or rollback.
 */
export function runAssuranceWithProcessCrash(options: {
  root?: string;
  crashAfterStage: AssuranceStage;
  plaintext?: string;
  operationId?: string;
  /** After crash: "resume" continues forward; "rollback" restores from checkpoint. */
  recovery: "resume" | "rollback";
}): AssuranceRunResult & {
  childExitCode: number | null;
  childCrashed: boolean;
  recoveryMode: "resume" | "rollback";
} {
  const { runId, storePath } = createAssuranceRunDir({ root: options.root });
  const operationId = options.operationId ?? randomUUID();
  const plaintext = options.plaintext ?? `crash-demo-${runId.slice(0, 8)}`;

  // Seed keyring so worker and parent share durable private material
  const keyring = createHybridKeyring();
  writePrivateKeyring(storePath, keyring);

  const worker = path.resolve(process.cwd(), "scripts/assurance-crash-worker.ts");
  const child = spawnSync(
    "npx",
    [
      "tsx",
      worker,
      "--store",
      storePath,
      "--run-id",
      runId,
      "--operation-id",
      operationId,
      "--plaintext",
      plaintext,
      "--crash-after",
      options.crashAfterStage,
    ],
    {
      encoding: "utf8",
      env: { ...process.env, PQC_ASSURANCE_WORKER: "1" },
      cwd: process.cwd(),
    },
  );

  const childCrashed = child.status === WORKER_EXIT_CRASH;
  if (!childCrashed && child.status !== 0) {
    const detail = (child.stderr || child.stdout || "").slice(0, 2000);
    throw new Error(
      `Crash worker unexpected exit ${child.status}: ${detail}`,
    );
  }
  if (!childCrashed) {
    throw new Error(
      `Expected worker exit ${WORKER_EXIT_CRASH}, got ${child.status}`,
    );
  }

  // Independent recovery in THIS process after child death
  const recovered =
    options.recovery === "rollback"
      ? rollbackAssuranceRun(storePath)
      : resumeAssuranceRun(storePath);

  return {
    ...recovered,
    childExitCode: child.status,
    childCrashed: true,
    recoveryMode: options.recovery,
  };
}

export { WORKER_EXIT_CRASH };
