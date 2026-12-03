/**
 * CRI-PQM pilot validation — SoT after CRI-TRANSFORM-01-B75 leaf extract
 * (TX-P5-PQM first isolatable heavy-dep reversible leaf).
 *
 * Extracted from `migration/pilot/validate.ts` (compatibility re-export
 * retained at old path). Lab/pilot estate validation only — not a production
 * cutover grant; does not authorize production migrate / key rotation.
 * Deferred heavy deps (`migration/execution`, `migration/orchestration`)
 * remain under migration/. Holds unchanged.
 */

import path from "node:path";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { buildOperationalAuditPack } from "../../core/audit/operational-pack";
import { createHybridKeyring, utf8Encode } from "../../core/crypto";
import {
  migrateLegacyBlob,
  sealLegacyRsaDemo,
} from "../../migration/execution";
import { createMigrationCheckpoint } from "./rollback";
import {
  backupRecoveryState,
  recoverInterruptedOrchestrator,
  restoreRecoveryState,
  verifyCheckpointRestore,
} from "./recovery";
import {
  advanceOrchestrator,
  createOrchestratorJob,
} from "../../migration/orchestration/orchestrator";
import { inventoryCertificates } from "../../infrastructure/certificates/inventory";
import { assessTlsConfigs } from "../../infrastructure/tls/assess";
import { assessSshConfigs } from "../../infrastructure/ssh/assess";

export interface PilotValidationResult {
  productVersion: "0.1.0";
  estatePath: string;
  checks: Record<string, boolean>;
  failures: string[];
  passed: boolean;
  auditCorrelationId: string;
  discoveryTotal: number;
}

/**
 * Pilot validation against a representative enterprise estate.
 * Covers discover/assess auditability, recovery, and non-destructive migration proof.
 */
export async function runPilotValidation(
  estatePath: string,
): Promise<PilotValidationResult> {
  const abs = path.resolve(estatePath);
  const failures: string[] = [];
  const checks: Record<string, boolean> = {};

  const exportDir = mkdtempSync(path.join(tmpdir(), "pqc-pilot-audit-"));
  const pack = await buildOperationalAuditPack({
    rootPath: abs,
    actor: "pilot-validator",
    exportDir,
  });
  checks.discoveryFoundAssets = pack.discovery.total >= 5;
  checks.discoveryReadOnly = pack.discovery.readOnly === true;
  checks.auditTraceable = pack.traceable;
  checks.auditExported = Boolean(pack.exportDigest);
  checks.assessmentScored = pack.assessment.organizationScore > 0;
  if (!checks.discoveryFoundAssets) failures.push("pilot estate too thin (<5 assets)");
  if (!checks.discoveryReadOnly) failures.push("discovery not read-only");
  if (!checks.auditTraceable) failures.push("audit correlation broken");
  if (!checks.auditExported) failures.push("audit export missing");

  const certs = await inventoryCertificates(abs);
  const tls = await assessTlsConfigs(abs);
  const ssh = await assessSshConfigs(abs);
  checks.certsPresent = certs.certificates.length >= 2;
  checks.tlsPresent = tls.summary.total >= 1;
  checks.sshPresent = ssh.summary.total >= 1;
  if (!checks.certsPresent) failures.push("pilot estate missing certificates");
  if (!checks.tlsPresent) failures.push("pilot estate missing TLS configs");
  if (!checks.sshPresent) failures.push("pilot estate missing SSH configs");

  const keyring = createHybridKeyring();
  const message = "pilot-enterprise-record";
  const legacy = sealLegacyRsaDemo(utf8Encode(message), keyring);
  const migrated = migrateLegacyBlob({
    legacy,
    keyring,
    targetPhase: "hybrid-dual",
    authorize: true,
    dryRun: false,
    actor: "pilot-validator",
  });
  const checkpoint = createMigrationCheckpoint({
    phaseBefore: "rsa-legacy",
    phaseAfter: "hybrid-dual",
    legacyBlob: legacy,
    hybridEnvelope: migrated.envelope,
    plaintext: message,
  });
  const restore = verifyCheckpointRestore({ checkpoint, keyring });
  checks.checkpointRestore = restore.ok;
  if (!restore.ok) failures.push("checkpoint restore failed");

  const job = createOrchestratorJob({ dryRun: true, canaryPercent: 5 });
  advanceOrchestrator(job);
  advanceOrchestrator(job);
  const interrupted = recoverInterruptedOrchestrator(job);
  checks.interruptedResume =
    interrupted.resumed &&
    interrupted.after.checkpoints.length > interrupted.before.checkpoints.length;
  if (!checks.interruptedResume) failures.push("interrupted orchestrator resume failed");

  const backup = backupRecoveryState({
    checkpoints: [checkpoint],
    jobs: [job],
  });
  const restoredState = restoreRecoveryState(backup.dir);
  checks.backupIntegrity = restoredState.integrityOk;
  checks.backupRestored =
    restoredState.checkpoints.length === 1 && restoredState.jobs.length === 1;
  if (!checks.backupIntegrity) failures.push("recovery backup digest mismatch");
  if (!checks.backupRestored) failures.push("recovery restore incomplete");

  return {
    productVersion: "0.1.0",
    estatePath: abs,
    checks,
    failures,
    passed: failures.length === 0,
    auditCorrelationId: pack.correlationId,
    discoveryTotal: pack.discovery.total,
  };
}
