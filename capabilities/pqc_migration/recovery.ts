/**
 * CRI-PQM recovery backup / restore drills — SoT after
 * CRI-TRANSFORM-01-B51 leaf extract (TX-P5-PQM ninth reversible leaf).
 *
 * Extracted from `migration/recovery/index.ts` (compatibility re-export
 * retained at old path). Lab restore drills and checkpoint verification only —
 * not a production cutover grant; does not auto-delete legacy material.
 * Composes local rollback + orchestration leaves. Holds unchanged.
 */

import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { createHash, randomUUID } from "node:crypto";
import type { MigrationCheckpoint } from "./rollback";
import { restoreFromCheckpoint } from "./rollback";
import type { HybridKeyring } from "../../core/crypto";
import {
  advanceOrchestrator,
  type OrchestratorJob,
  orchestratorStatusView,
  resumeOrchestrator,
  serializeOrchestratorJob,
  deserializeOrchestratorJob,
} from "./orchestration";

export interface RecoveryBackupManifest {
  id: string;
  productVersion: "0.1.0";
  createdAt: string;
  checkpointCount: number;
  orchestratorJobIds: string[];
  digestSha256: string;
}

export interface RecoveryBackup {
  dir: string;
  manifest: RecoveryBackupManifest;
}

function defaultRoot() {
  return (
    process.env.PQC_CHECKPOINT_DIR ||
    path.join(process.cwd(), ".pqc-migrate/recovery")
  );
}

/**
 * Persist migration checkpoints + orchestrator job snapshot for restore drills.
 */
export function backupRecoveryState(options: {
  checkpoints: MigrationCheckpoint[];
  jobs: OrchestratorJob[];
  dir?: string;
}): RecoveryBackup {
  const root = path.resolve(options.dir ?? defaultRoot());
  const id = randomUUID();
  const dir = path.join(root, id);
  mkdirSync(dir, { recursive: true, mode: 0o700 });

  const payload = {
    checkpoints: options.checkpoints,
    jobs: options.jobs.map(serializeOrchestratorJob),
  };
  const body = JSON.stringify(payload, null, 2);
  writeFileSync(path.join(dir, "state.json"), body, { mode: 0o600 });
  const digestSha256 = createHash("sha256").update(body).digest("hex");
  const manifest: RecoveryBackupManifest = {
    id,
    productVersion: "0.1.0",
    createdAt: new Date().toISOString(),
    checkpointCount: options.checkpoints.length,
    orchestratorJobIds: options.jobs.map((j) => j.id),
    digestSha256,
  };
  writeFileSync(
    path.join(dir, "manifest.json"),
    JSON.stringify(manifest, null, 2),
    { mode: 0o600 },
  );
  return { dir, manifest };
}

export function restoreRecoveryState(dir: string): {
  checkpoints: MigrationCheckpoint[];
  jobs: OrchestratorJob[];
  manifest: RecoveryBackupManifest;
  integrityOk: boolean;
} {
  const abs = path.resolve(dir);
  const manifest = JSON.parse(
    readFileSync(path.join(abs, "manifest.json"), "utf8"),
  ) as RecoveryBackupManifest;
  const body = readFileSync(path.join(abs, "state.json"), "utf8");
  const digest = createHash("sha256").update(body).digest("hex");
  const payload = JSON.parse(body) as {
    checkpoints: MigrationCheckpoint[];
    jobs: ReturnType<typeof serializeOrchestratorJob>[];
  };
  return {
    checkpoints: payload.checkpoints,
    jobs: payload.jobs.map(deserializeOrchestratorJob),
    manifest,
    integrityOk: digest === manifest.digestSha256,
  };
}

/**
 * Simulate interrupted operation: crash mid-pipeline, resume from last checkpoint.
 */
export function recoverInterruptedOrchestrator(job: OrchestratorJob): {
  before: ReturnType<typeof orchestratorStatusView>;
  after: ReturnType<typeof orchestratorStatusView>;
  resumed: boolean;
} {
  const before = orchestratorStatusView(job);
  // Persist crash image
  const crashPath = path.join(
    defaultRoot(),
    "interrupted",
    `${job.id}.json`,
  );
  mkdirSync(path.dirname(crashPath), { recursive: true, mode: 0o700 });
  const tmp = `${crashPath}.tmp`;
  writeFileSync(tmp, JSON.stringify(serializeOrchestratorJob(job)), {
    mode: 0o600,
  });
  renameSync(tmp, crashPath);

  const loaded = deserializeOrchestratorJob(
    JSON.parse(readFileSync(crashPath, "utf8")),
  );
  const resumed = resumeOrchestrator(loaded);
  // Continue one stage after resume
  advanceOrchestrator(resumed);
  return {
    before,
    after: orchestratorStatusView(resumed),
    resumed: true,
  };
}

export function verifyCheckpointRestore(options: {
  checkpoint: MigrationCheckpoint;
  keyring: HybridKeyring;
}): { ok: boolean; matchesCheckpoint: boolean } {
  const result = restoreFromCheckpoint(options);
  return {
    ok: result.matchesCheckpoint && result.recoveredFrom === "legacy-rsa",
    matchesCheckpoint: result.matchesCheckpoint,
  };
}

export function interruptedJobExists(jobId: string): boolean {
  return existsSync(
    path.join(defaultRoot(), "interrupted", `${jobId}.json`),
  );
}
