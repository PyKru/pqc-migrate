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
  parseCrashPlan,
  rejectWeakerFallback,
  shouldCrash,
  type AssuranceCrashPlan,
  type CrashWindow,
  type ProviderOutageFlags,
} from "./faults";
import { AssuranceLockError, withStoreLock } from "./lock";
import { writeDurableCommit } from "./commit";
import {
  assertStoreWritable,
  buildManifest,
  cleanupTempArtifacts,
  CorruptCheckpointError,
  createAssuranceRunDir,
  readCheckpoint,
  readEvidence,
  readManifest,
  readPrivateKeyring,
  writeCheckpoint,
  writeEvidence,
  writePrivateKeyring,
  writeTornFile,
} from "./store";
import { writeTrustReceipt } from "./trust";
import type {
  AssuranceOperationEvidence,
  AssurancePolicySnapshot,
  AssuranceProviderSnapshot,
  AssuranceRunManifest,
  AssuranceStage,
  AssuranceSubjectBinding,
} from "./types";
import { PACKAGE_VERSION_PIN } from "./types";
import { assertRolledBackCryptoState } from "./crypto-state";
import {
  assertSafeRunId,
  assertSafeStorePath,
  assertStoreBoundary,
} from "./paths";
import {
  AssuranceSubjectBindingError,
  assertSameSubjectBinding,
  normalizeSubjectBinding,
} from "./subject-binding";

const WORKER_EXIT_CRASH = 77;

export interface AssuranceRunOptions {
  root?: string;
  runId?: string;
  operationId?: string;
  plaintext?: string;
  /** Persist then throw/exit after this stage completes (after-persist window). */
  crashAfterStage?: AssuranceStage | null;
  /** Fine-grained crash window plan (preferred over crashAfterStage alone). */
  crashPlan?: AssuranceCrashPlan | null;
  providerOutage?: Partial<ProviderOutageFlags>;
  attemptWeakerFallback?: boolean;
  resume?: boolean;
  storePath?: string;
  keyring?: HybridKeyring;
  actor?: string;
  workerMode?: boolean;
  /**
   * Skip exclusive lock — REQUIRES env `PQC_ASSURANCE_ALLOW_SKIP_LOCK=1`.
   * Not for production callers.
   */
  skipLock?: boolean;
  /**
   * Required for new operations (E2E-EXP-03). Bind assessment/asset/finding.
   * On resume, omit to use the persisted binding; providing a different binding fails closed.
   */
  subjectBinding?: AssuranceSubjectBinding;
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
  crashWindow?: CrashWindow;
  providerOutageDetail?: string;
  downgradeRejected?: string;
  lockError?: string;
  cryptoAssertion?: ReturnType<typeof assertRolledBackCryptoState>;
  idempotent?: boolean;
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
  crashPlan: AssuranceCrashPlan | null;
  outage: ProviderOutageFlags;
  workerMode: boolean;
  actor: string;
  subjectBinding: AssuranceSubjectBinding;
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
    crashAfterStage: state.crashPlan?.stage ?? null,
    providerOutage: {
      beforeExecution: state.outage.beforeExecution,
      duringExecution: state.outage.duringExecution,
      detail: outageDetail,
    },
    result,
    subjectBinding: state.subjectBinding,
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
    subjectBinding: state.subjectBinding,
  });
  assertNoSecretLeak(manifest);
  // Layer 2 authenticity anchor (private/) then multi-file commit marker (last).
  writeTrustReceipt(state.storePath, evidence);
  writeDurableCommit(state.storePath, {
    operationId: state.operationId,
    runId: state.runId,
    at: evidence.updatedAt,
    stage,
    status,
    evidenceContentSha256: evidence.contentSha256,
  });
  return evidence;
}

function fireCrash(
  state: WorkingState,
  stage: AssuranceStage,
  window: CrashWindow,
): void {
  if (!shouldCrash(state.crashPlan, stage, window)) return;
  // after-persist: stage durable — evidence.stage = completed stage (resume advances).
  // before-persist / during-write: stage NOT durable — evidence.stage stays at last
  // completed durable stage so resume retries the failed stage.
  const durableStage: AssuranceStage =
    window === "after-persist"
      ? stage
      : state.stagesCompleted.at(-1) ?? "init";
  const detail =
    window === "after-persist"
      ? `Durable state written; intentional crash after-persist at ${stage}`
      : window === "before-persist"
        ? `Crash before-persist at ${stage}; stage work may be in-memory only`
        : `Crash during-checkpoint-write at ${stage}; checkpoint may be torn`;
  persistEvidence(state, durableStage, "crashed", detail);
  if (state.workerMode) {
    process.exitCode = WORKER_EXIT_CRASH;
  }
  throw new AssuranceCrashSignal(stage, window);
}

function markStage(state: WorkingState, stage: AssuranceStage): void {
  if (!state.stagesCompleted.includes(stage)) {
    state.stagesCompleted.push(stage);
  }
}

function skipLockAllowed(): boolean {
  return process.env.PQC_ASSURANCE_ALLOW_SKIP_LOCK === "1";
}

function locked<T>(
  storePath: string,
  skipLock: boolean | undefined,
  fn: () => T,
): T {
  if (skipLock) {
    if (!skipLockAllowed()) {
      throw new Error(
        "skipLock is disabled unless PQC_ASSURANCE_ALLOW_SKIP_LOCK=1 (test/internal only)",
      );
    }
    return fn();
  }
  return withStoreLock(storePath, fn);
}

/**
 * Execute or resume a durable assurance migration in this process.
 */
export function runAssuranceMigration(
  options: AssuranceRunOptions = {},
): AssuranceRunResult {
  if (options.resume && options.storePath) {
    return resumeAssuranceRun(assertSafeStorePath(options.storePath), {
      crashAfterStage: options.crashAfterStage ?? null,
      crashPlan: options.crashPlan ?? null,
      workerMode: options.workerMode,
      actor: options.actor,
      skipLock: options.skipLock,
      subjectBinding: options.subjectBinding,
    });
  }

  let subjectBinding: AssuranceSubjectBinding;
  try {
    subjectBinding = normalizeSubjectBinding(options.subjectBinding);
  } catch (err) {
    if (err instanceof AssuranceSubjectBindingError) {
      throw err;
    }
    throw err;
  }

  const created = options.storePath
    ? {
        runId: assertSafeRunId(
          options.runId ?? path.basename(path.resolve(options.storePath)),
        ),
        storePath: assertSafeStorePath(options.storePath),
      }
    : createAssuranceRunDir({
        root: options.root,
        runId: options.runId,
      });
  const { runId, storePath } = created;

  try {
    return locked(storePath, options.skipLock, () => {
      assertStoreBoundary(storePath);
      assertStoreWritable(storePath);
      cleanupTempArtifacts(storePath);

      const operationId = options.operationId ?? randomUUID();
      const plaintext =
        options.plaintext ??
        `assurance-payload-${createHash("sha256").update(operationId).digest("hex").slice(0, 12)}`;
      const keyring =
        options.keyring ??
        (options.storePath
          ? readPrivateKeyring(storePath)
          : createHybridKeyring());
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
        crashPlan: parseCrashPlan({
          crashAfterStage: options.crashAfterStage,
          crashPlan: options.crashPlan,
        }),
        outage: outageFlags(options.providerOutage),
        workerMode: options.workerMode ?? false,
        actor: options.actor ?? "assurance-runner",
        subjectBinding,
      };

      try {
        return executeStages(state, {
          attemptWeakerFallback: options.attemptWeakerFallback ?? false,
          fromStage: "init",
        });
      } catch (err) {
        return handleRunError(state, err);
      }
    });
  } catch (err) {
    if (err instanceof AssuranceLockError) {
      return {
        storePath,
        runId,
        operationId: options.operationId ?? "lock-blocked",
        status: "failed",
        evidence: {
          kind: "migration-assurance-evidence",
          schemaVersion: "1.0.0",
          packageVersion: PACKAGE_VERSION_PIN,
          operationId: options.operationId ?? "lock-blocked",
          runId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          stage: "failed",
          status: "failed",
          policy: policySnapshot("ML-KEM-768", false),
          provider: {
            providerId: "none",
            keyringPublicFingerprint: "",
            keyringId: "",
            kemId: "ML-KEM-768",
            signatureId: "ML-DSA-65",
          },
          state: {
            legacyBlobSha256: "",
            hybridEnvelopeSha256: null,
            plaintextSha256: "",
          },
          checkpointId: null,
          storePath,
          crashAfterStage: null,
          providerOutage: {
            beforeExecution: false,
            duringExecution: false,
            detail: "",
          },
          result: err.message,
          subjectBinding,
          contentSha256: "",
          hashMetadata: {
            algorithm: "SHA-256",
            digests: { canonicalContentSha256: "" },
            scopes: {
              rawFile: "raw-file",
              canonicalContent: "canonical-json-excluding-digests",
            },
          },
        },
        manifest: {
          kind: "migration-assurance-run",
          schemaVersion: "1.0.0",
          packageVersion: PACKAGE_VERSION_PIN,
          runId,
          operationId: options.operationId ?? "lock-blocked",
          createdAt: new Date().toISOString(),
          storePath,
          stagesCompleted: [],
          lastDurableStage: "failed",
          status: "failed",
          artifactHashes: { "evidence.json": "" },
          evidenceContentSha256: "",
          subjectBinding,
          secretsExported: false,
        },
        stagesCompleted: [],
        lockError: err.message,
      };
    }
    throw err;
  }
}

function executeStages(
  state: WorkingState,
  opts: { attemptWeakerFallback: boolean; fromStage: AssuranceStage },
): AssuranceRunResult {
  const startIdx = stageIndex(opts.fromStage);

  if (startIdx <= stageIndex("init")) {
    markStage(state, "init");
    persistEvidence(
      state,
      "init",
      "running",
      "Run directory and keyring sealed under private/",
    );
    fireCrash(state, "init", "after-persist");
  }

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
    persistEvidence(
      state,
      "policy-check",
      "running",
      "Policy negotiation accepted",
    );
    fireCrash(state, "policy-check", "after-persist");
  }

  if (startIdx <= stageIndex("legacy-seal")) {
    fireCrash(state, "legacy-seal", "before-persist");
    state.legacy = sealLegacyRsaDemo(utf8Encode(state.plaintext), state.keyring);
    state.checkpoint = createMigrationCheckpoint({
      phaseBefore: "rsa-legacy",
      phaseAfter: "rsa-legacy",
      legacyBlob: state.legacy,
      plaintext: state.plaintext,
    });
    if (shouldCrash(state.crashPlan, "legacy-seal", "during-checkpoint-write")) {
      writeTornFile(
        path.join(state.storePath, "checkpoint.json"),
        '{"id":"torn","legacyBlob":',
      );
      fireCrash(state, "legacy-seal", "during-checkpoint-write");
    }
    writeCheckpoint(state.storePath, state.checkpoint);
    markStage(state, "legacy-seal");
    persistEvidence(
      state,
      "legacy-seal",
      "running",
      "Legacy RSA blob sealed; pre-migration checkpoint durable",
    );
    fireCrash(state, "legacy-seal", "after-persist");
  }

  if (startIdx <= stageIndex("migrate-hybrid")) {
    checkProviderAvailable({
      providerId: state.keyring.providerId,
      outage: state.outage,
      phase: "during",
    });
    if (!state.legacy) {
      throw new Error("Cannot migrate without legacy blob");
    }
    fireCrash(state, "migrate-hybrid", "before-persist");
    const migrated = migrateLegacyBlob({
      legacy: state.legacy,
      keyring: state.keyring,
      targetPhase: "hybrid-dual",
      authorize: true,
      dryRun: false,
      actor: state.actor,
    });
    state.envelope = migrated.envelope ?? null;
    state.checkpoint = createMigrationCheckpoint({
      phaseBefore: "rsa-legacy",
      phaseAfter: "hybrid-dual",
      legacyBlob: state.legacy,
      hybridEnvelope: state.envelope ?? undefined,
      plaintext: state.plaintext,
    });
    if (
      shouldCrash(state.crashPlan, "migrate-hybrid", "during-checkpoint-write")
    ) {
      // Partial hybrid-envelope write — torn checkpoint on disk
      const torn =
        JSON.stringify({
          id: "torn-hybrid",
          phaseBefore: "rsa-legacy",
          phaseAfter: "hybrid-dual",
          legacyBlob: state.legacy,
          hybridEnvelope: {
            v: 1,
            mode: "hybrid-dual",
            ciphertext: "PARTIAL_ONLY",
          },
        }).slice(0, 120) + ",\"incomplete\":";
      writeTornFile(path.join(state.storePath, "checkpoint.json"), torn);
      fireCrash(state, "migrate-hybrid", "during-checkpoint-write");
    }
    writeCheckpoint(state.storePath, state.checkpoint);
    markStage(state, "migrate-hybrid");
    persistEvidence(state, "migrate-hybrid", "running", migrated.job.detail);
    fireCrash(state, "migrate-hybrid", "after-persist");
  }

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
    fireCrash(state, "verify-forward", "after-persist");
  }

  if (startIdx <= stageIndex("checkpoint")) {
    if (!state.legacy) throw new Error("Missing legacy for checkpoint");
    fireCrash(state, "checkpoint", "before-persist");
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
    fireCrash(state, "checkpoint", "after-persist");
  }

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
    let evidence: AssuranceOperationEvidence;
    let manifest: AssuranceRunManifest;
    try {
      evidence = readEvidence(state.storePath);
      manifest = readManifest(state.storePath);
    } catch {
      evidence = persistEvidence(
        state,
        err.afterStage,
        "crashed",
        err.message,
      );
      manifest = readManifest(state.storePath);
    }
    return {
      storePath: state.storePath,
      runId: state.runId,
      operationId: state.operationId,
      status: "crashed",
      evidence,
      manifest,
      stagesCompleted: state.stagesCompleted,
      crashSignal: err.afterStage,
      crashWindow: err.window,
    };
  }
  if (err instanceof CorruptCheckpointError) {
    const evidence = persistEvidence(
      state,
      state.stagesCompleted.at(-1) ?? "failed",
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
    crashPlan?: AssuranceCrashPlan | null;
    workerMode?: boolean;
    actor?: string;
    skipLock?: boolean;
    subjectBinding?: AssuranceSubjectBinding;
  },
): AssuranceRunResult {
  const safeStore = assertSafeStorePath(storePath);
  return locked(safeStore, options?.skipLock, () => {
    assertStoreBoundary(safeStore);
    assertStoreWritable(safeStore);
    cleanupTempArtifacts(safeStore);

    const evidence = readEvidence(safeStore);
    const persistedBinding = normalizeSubjectBinding(evidence.subjectBinding);
    if (options?.subjectBinding) {
      assertSameSubjectBinding(
        persistedBinding,
        options.subjectBinding,
        "resume subjectBinding",
      );
    }
    const manifestBinding = readManifest(safeStore).subjectBinding;
    if (manifestBinding) {
      assertSameSubjectBinding(
        persistedBinding,
        manifestBinding,
        "manifest subjectBinding",
      );
    }

    if (evidence.status === "completed" && evidence.stage === "complete") {
      return {
        storePath: safeStore,
        runId: evidence.runId,
        operationId: evidence.operationId,
        status: "completed",
        evidence,
        manifest: readManifest(safeStore),
        stagesCompleted: readManifest(safeStore).stagesCompleted,
        idempotent: true,
      };
    }
    if (evidence.status === "rolled-back") {
      // Resume after rollback is a no-op — do not contradict rolled-back state.
      return {
        storePath: safeStore,
        runId: evidence.runId,
        operationId: evidence.operationId,
        status: "rolled-back",
        evidence,
        manifest: readManifest(safeStore),
        stagesCompleted: readManifest(safeStore).stagesCompleted,
        idempotent: true,
      };
    }

    let checkpoint: MigrationCheckpoint | null;
    try {
      checkpoint = readCheckpoint(safeStore);
    } catch (err) {
      if (err instanceof CorruptCheckpointError) {
        throw err;
      }
      throw err;
    }
    const keyring = readPrivateKeyring(safeStore);
    const last = evidence.stage;

    if (!checkpoint) {
      throw new Error("Cannot resume: missing durable checkpoint");
    }
    const restored = restoreFromCheckpoint({ checkpoint, keyring });
    if (!restored.matchesCheckpoint) {
      throw new Error("Cannot resume: checkpoint plaintext hash mismatch");
    }

    const state: WorkingState = {
      storePath: safeStore,
      runId: evidence.runId,
      operationId: evidence.operationId,
      createdAt: evidence.createdAt,
      plaintext: restored.plaintext,
      keyring,
      legacy: checkpoint.legacyBlob,
      envelope: checkpoint.hybridEnvelope ?? null,
      checkpoint,
      stagesCompleted: [...(readManifest(safeStore).stagesCompleted ?? [])],
      crashPlan: parseCrashPlan({
        crashAfterStage: options?.crashAfterStage,
        crashPlan: options?.crashPlan,
      }),
      outage: { beforeExecution: false, duringExecution: false },
      workerMode: options?.workerMode ?? false,
      actor: options?.actor ?? "assurance-resume",
      subjectBinding: persistedBinding,
    };

    const next =
      last === "complete"
        ? "complete"
        : last === "failed" || last === "rolled-back"
          ? "init"
          : nextStage(last);

    try {
      return executeStages(state, {
        attemptWeakerFallback: false,
        fromStage: evidence.status === "crashed" ? nextStage(last) : next,
      });
    } catch (err) {
      return handleRunError(state, err);
    }
  });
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
 * Idempotent: repeated calls keep rolled-back status and re-assert crypto state.
 */
export function rollbackAssuranceRun(storePath: string, options?: {
  skipLock?: boolean;
  expectedPlaintext?: string;
}): AssuranceRunResult {
  const safeStore = assertSafeStorePath(storePath);
  return locked(safeStore, options?.skipLock, () => {
    assertStoreBoundary(safeStore);
    assertStoreWritable(safeStore);
    const evidence = readEvidence(safeStore);

    if (evidence.status === "rolled-back" && evidence.stage === "rolled-back") {
      const cryptoAssertion = assertRolledBackCryptoState(
        safeStore,
        options?.expectedPlaintext,
      );
      if (!cryptoAssertion.ok) {
        throw new Error(
          `Idempotent rollback crypto assertion failed: ${cryptoAssertion.detail}`,
        );
      }
      return {
        storePath: safeStore,
        runId: evidence.runId,
        operationId: evidence.operationId,
        status: "rolled-back",
        evidence,
        manifest: readManifest(safeStore),
        stagesCompleted: readManifest(safeStore).stagesCompleted,
        rollback: restoreFromCheckpoint({
          checkpoint: readCheckpoint(safeStore)!,
          keyring: readPrivateKeyring(safeStore),
        }),
        cryptoAssertion,
        idempotent: true,
      };
    }

    let checkpoint: MigrationCheckpoint;
    try {
      const cp = readCheckpoint(safeStore);
      if (!cp) throw new Error("No durable checkpoint to roll back");
      checkpoint = cp;
    } catch (err) {
      if (err instanceof CorruptCheckpointError) throw err;
      throw err;
    }

    const keyring = readPrivateKeyring(safeStore);
    const restored = restoreFromCheckpoint({ checkpoint, keyring });
    if (!restored.matchesCheckpoint) {
      throw new Error("Rollback failed: plaintext hash mismatch");
    }
    if (
      options?.expectedPlaintext !== undefined &&
      restored.plaintext !== options.expectedPlaintext
    ) {
      throw new Error("Rollback failed: plaintext does not match expected");
    }

    const priorStages = readManifest(safeStore).stagesCompleted.filter(
      (s) => s !== "rolled-back",
    );
    const state: WorkingState = {
      storePath: safeStore,
      runId: evidence.runId,
      operationId: evidence.operationId,
      createdAt: evidence.createdAt,
      plaintext: restored.plaintext,
      keyring,
      legacy: checkpoint.legacyBlob,
      envelope: null, // rolled-back evidence must not claim active hybrid
      checkpoint,
      stagesCompleted: [...priorStages, "rolled-back"],
      crashPlan: null,
      outage: { beforeExecution: false, duringExecution: false },
      workerMode: false,
      actor: "assurance-rollback",
      subjectBinding: normalizeSubjectBinding(evidence.subjectBinding),
    };
    const rolled = persistEvidence(
      state,
      "rolled-back",
      "rolled-back",
      `Rolled back via durable checkpoint ${checkpoint.id}; recoveredFrom=${restored.recoveredFrom}`,
    );
    const cryptoAssertion = assertRolledBackCryptoState(
      safeStore,
      options?.expectedPlaintext ?? restored.plaintext,
    );
    if (!cryptoAssertion.ok) {
      throw new Error(`Rollback crypto assertion failed: ${cryptoAssertion.detail}`);
    }
    return {
      storePath: safeStore,
      runId: state.runId,
      operationId: state.operationId,
      status: "rolled-back",
      evidence: rolled,
      manifest: readManifest(safeStore),
      stagesCompleted: state.stagesCompleted,
      rollback: restored,
      cryptoAssertion,
    };
  });
}

/**
 * Crash injection across a real child process boundary, then resume or rollback.
 */
export function runAssuranceWithProcessCrash(options: {
  root?: string;
  crashAfterStage?: AssuranceStage;
  crashPlan?: AssuranceCrashPlan;
  plaintext?: string;
  operationId?: string;
  recovery: "resume" | "rollback";
  subjectBinding?: AssuranceSubjectBinding;
}): AssuranceRunResult & {
  childExitCode: number | null;
  childCrashed: boolean;
  recoveryMode: "resume" | "rollback";
} {
  const plan =
    options.crashPlan ??
    (options.crashAfterStage
      ? { stage: options.crashAfterStage, window: "after-persist" as const }
      : null);
  if (!plan) {
    throw new Error("crashAfterStage or crashPlan required");
  }

  const subjectBinding = normalizeSubjectBinding(options.subjectBinding);

  const { runId, storePath } = createAssuranceRunDir({ root: options.root });
  const operationId = options.operationId ?? randomUUID();
  const plaintext = options.plaintext ?? `crash-demo-${runId.slice(0, 8)}`;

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
      plan.stage,
      "--crash-window",
      plan.window,
      "--subject-binding-json",
      JSON.stringify(subjectBinding),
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
    throw new Error(`Crash worker unexpected exit ${child.status}: ${detail}`);
  }
  if (!childCrashed) {
    throw new Error(
      `Expected worker exit ${WORKER_EXIT_CRASH}, got ${child.status}`,
    );
  }

  const recovered =
    options.recovery === "rollback"
      ? rollbackAssuranceRun(storePath, { expectedPlaintext: plaintext })
      : resumeAssuranceRun(storePath);

  return {
    ...recovered,
    childExitCode: child.status,
    childCrashed: true,
    recoveryMode: options.recovery,
  };
}

export { WORKER_EXIT_CRASH };
export { assertRolledBackCryptoState } from "./crypto-state";
export { acquireStoreLock, AssuranceLockError } from "./lock";
export {
  CorruptCheckpointError,
  writeTornFile,
  listTempArtifacts,
  cleanupTempArtifacts,
  atomicWrite,
  assertStoreWritable,
} from "./store";
