/**
 * CRI-ENTERPRISE-TRANSFORM-05 — maturity-exit honesty claim verifier.
 * Extends TRANSFORM-01/02 + EXIT5-LAB-ORCH-EVIDENCE-01 honesty tokens with
 * TRANSFORM-03 surfaces (expanded golden collectors, CBOM-EX-035 semantic
 * fidelity, mutate AuthorizationDecision wiring) without sealing Exit 5/6 Met.
 * CRI-EXIT6-LAB-CADENCE-HONESTY-01 adds `exit6-lab-cadence-ne-ops-soak`
 * (lab reassess cadence ≠ org operational soak) — still Not Met.
 * CRI-HONESTY-REGRESSION-FLOOR-01 pins authz CLI helper + lab docs soak-clean
 * + RSA-urgency banner honesty as a tip regression floor — still Not Met.
 * CRI-EXIT6-SOAK-INVENT-FAILCLOSED-01: invent-first soak discriminator + DRY
 * lab≠ops helpers — still Not Met.
 * CRI-EXIT6-SOAK-INVENT-SYNONYM-01: densify soak invent near-miss synonyms —
 * still Not Met.
 * CRI-RSA-URGENCY-BANNER-HONESTY-DENSITY-01: emergency not-a-claim parity +
 * banner invent pin via soak invent discriminator — still Not Met.
 * CRI-EXIT5-LAB-MET-INVENT-DOCS-CLEAN-01: negation-aware Exit 5/6 Met invent +
 * Exit-5 lab docs Met-invent cleanliness — still Not Met.
 * CRI-EXIT5-MET-DENIAL-NEARMISS-01: densify denial near-miss strips
 * (doesn't / no Exit Met / never claims / or-list) — still Not Met.
 * CRI-RSA-URGENCY-REPORT-HONESTY-FLOOR-01: promote report HTML/CSV honesty
 * into maturity tip floor (synthetic fragments; closes L-UNIT-ONLY) — still Not Met.
 * CRI-RSA-URGENCY-REPORT-FLOOR-HARDEN-01: report-unique chrome + live render
 * bind (closes L-CHROME-COINCIDENT; bridges L-SYNTHETIC-CHROME) — still Not Met.
 * CRI-RSA-URGENCY-HISTORICAL-PLAYBOOK-FLOOR-01: Wave 3 historical playbook
 * honesty tip floor (HISTORICAL_HONESTY + canMigrateWithMlKemAlone=false) — still Not Met.
 * CRI-RSA-URGENCY-CUSTODY-REALISM-FLOOR-01: Wave 4 custody realism tip floor
 * (SoftHSM fixture / no auto-replace / no whole-product FIPS) — still Not Met.
 * CRI-RSA-URGENCY-PURE-PQ-DESTINATION-FLOOR-01: Wave 2 pure-PQ destination tip
 * floor (hybrid transition-only · SLH-DSA evaluation · autoReplace false) — still Not Met.
 * CRI-EXIT6-REASSESS-EVIDENCE-FLOOR-01: densify exit6-reassess-evidence-schema
 * beyond fileExists into live envelope tip floor — still Not Met.
 * CRI-ASSURE-BIND-LOCAL-FIRST-FLOOR-01: readiness→assurance bind local-first tip
 * floor (not fleet · no auto-replace · PASS_WITH_LIMITATIONS · synthetic) — still Not Met.
 * CRI-CLOUD-KMS-HONESTY-FLOOR-01: Cloud KMS tip floor (mock≠live · LocalStack≠prod ·
 * LIVE/GATE/FIPS seals hard-false) — still Not Met.
 * CRI-OPENSSL-HONESTY-FLOOR-01: OpenSSL tip floor (classical≠PQ-exec · detect≠dispatch ·
 * FIPS module / whole-product FIPS hard-false) — still Not Met.
 * CRI-SEALED-CUSTODY-HONESTY-FLOOR-01: sealed custody tip floor (hsm-sealed /
 * local-sealed-kms software≠hardware · live/FIPS/cloudVendor hard-false) — still Not Met.
 * CRI-SOFTHSM-HONESTY-FLOOR-01: SoftHSM tip floor densify (fixture role ·
 * hardwareBacked=false · banners invent-clean · assertSoftHsmHonesty) — still Not Met.
 * CRI-EXIT5-PQM-LEAF-CUTOVER-FLAGS-FLOOR-01: multi-leaf PQM cutover/authorize
 * hard-false tip floor (pilot/suite/estate/recovery/rollback/validation/bind + orch)
 * — still Not Met.
 * CRI-EXIT5-PQM-PLANNING-LEAF-CUTOVER-FLAGS-FLOOR-01: residual planning/assessment/
 * readiness leaf cutover tip floor (sibling; does not weaken CYCLE-021) — still Not Met.
 * CRI-EXIT5-LAB-ORCH-EVIDENCE-FLOOR-01: densify exit5-lab-orch-scenario-present beyond
 * fileExists (scenario+docs + leaf floors + invent/Not Met + stage≠cutover) — still Not Met.
 * CRI-EXIT4-MULTI-POSTURE-GOLDEN-FLOOR-01: densify exit4-multi-posture-test + exit3-ranking-test
 * beyond fileExists (golden/ranking source honesty + live planning/downgrade/ranking SoT +
 * invent/Not Met) — still Not Met.
 * CRI-EXIT1-PKCS12-LAB-HYGIENE-FLOOR-01: densify exit1-pkcs12-lab-hygiene + transform-02/03 docs
 * beyond fileExists (rsa+ecdsa cert-bag-only · README invent/Not Met · parse keyBag-absent ·
 * hygiene unit · transform docs invent-clean) — still Not Met.
 * CRI-GOLDEN-EVIDENCE-DOCS-FLOOR-01: densify four doc: presence checks beyond fileExists
 * (plan/RI SoftHSM≠hardware · ADR non-merge/ranking · hold NOT APPROVED/Rank11 FORBIDDEN ·
 * invent/Not Met · platform-golden-path test) — still Not Met.
 * CRI-EXIT5-OPS-GAP-RECOVERY-FLOOR-01: tip-floor ops gap analysis invent-clean +
 * gap-open SoT + lab recovery backup/restore integrityOk (non-cutover) — still Not Met.
 * CRI-ENTERPRISE-TRANSFORM-05 WP-MIG-PILOT-FLOOR: pilot/validation checkpoint
 * restore honesty densify (pilotImpliesCutover false · invent fail-closed) — still Not Met.
 *
 * Encodes exits 1–4 honesty tokens and explicitly refuses Exits 5–6 “Met”
 * seals. Complements verifySecurityClaims; does not replace human IR.
 */

import {
  promises as fs,
  readFileSync,
  writeFileSync,
  mkdtempSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  backupRecoveryState,
  restoreRecoveryState,
  verifyCheckpointRestore,
} from "../../capabilities/pqc_migration/recovery";
import {
  createMigrationCheckpoint,
  rollbackGuidance,
} from "../../capabilities/pqc_migration/rollback";
import { createHybridKeyring, utf8Encode } from "../crypto";
import {
  migrateLegacyBlob,
  sealLegacyRsaDemo,
} from "../../migration/execution";
import { parsePkcs12PublicCerts } from "../../discovery/collectors/pkcs12-parse";
import { allowsSilentDowngrade } from "../policy-engine";
import {
  planningImpliesExecution,
  executionImpliesCutover,
  pqmFacadeAuthorizesProductionMigration,
  CRI_PQM_LEAF_EXTRACT_ORCHESTRATION,
  CRI_PQM_LEAF_EXTRACT_DESTINATION_PROFILE,
  CRI_PQM_LEAF_EXTRACT_DEPENDENCY_MAP,
  CRI_PQM_LEAF_EXTRACT_PILOT,
  CRI_PQM_LEAF_EXTRACT_VALIDATION_SUITE,
  CRI_PQM_LEAF_EXTRACT_ESTATE,
  CRI_PQM_LEAF_EXTRACT_RECOVERY,
  CRI_PQM_LEAF_EXTRACT_ROLLBACK,
  CRI_PQM_LEAF_EXTRACT_VALIDATION,
  CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE,
  CRI_PQM_LEAF_EXTRACT_ASSESSMENT,
  CRI_PQM_LEAF_EXTRACT_HISTORICAL_PLAYBOOK,
  CRI_PQM_LEAF_EXTRACT_PLANNING,
  CRI_PQM_LEAF_EXTRACT_TARGETS,
  CRI_PQM_LEAF_EXTRACT_READINESS_TYPES,
} from "../../capabilities/pqc_migration/boundary";
import {
  PURE_PQ_CUTOVER_WAVES,
  PURE_PQ_DESTINATION,
} from "../../capabilities/pqc_migration/destination-profile";
import { READINESS_ASSURANCE_BIND_LIMITATIONS } from "../../capabilities/pqc_migration/bind-assurance";
import { RISK_POSTURE_BANNERS } from "../../capabilities/pqc_migration/assessment";
import {
  HISTORICAL_HONESTY,
  buildHistoricalRsaPlaybook,
} from "../../capabilities/pqc_migration/historical-playbook";
import type { DiscoveryReport } from "../../migration/discovery";
import {
  RI_RANKING_DELTA_EXACT,
  RI_RANKING_DELTA_PARTIAL_PARAMS,
  AUTHORIZE_RI_RISK_ANNOTATION_FEED,
} from "../../capabilities/discovery/discovery-ri-bridge";
import { CONTINUOUS_INGESTION_READY_FORBIDDEN } from "../../capabilities/ri/ingest-scale-authorization-gate";
import { buildExternalHoldScaffoldingEvidence } from "../../capabilities/ri/external-hold-scaffolding";
import {
  SOFTHSM_SOFTWARE_FIXTURE_NOTE,
  assertSoftHsmHonesty,
  noteClaimsSoftHsmHardwareInvent,
  softHsmHonestyBanners,
  type SoftHsmHonestySurface,
} from "../providers/softhsm-honesty";
import { custodyStatusReport } from "../providers/custody-status";
import {
  CLOUD_KMS_LOCALSTACK_NOT_PROD_NOTE,
  CLOUD_KMS_MOCK_NOT_LIVE_NOTE,
  CLOUD_KMS_NO_FIPS_WHOLE_PRODUCT_NOTE,
  assertCloudKmsHonesty,
  cloudKmsHonestyBanners,
  noteClaimsCloudKmsInvent,
  type CloudKmsHonestySurface,
} from "../providers/cloud-kms-honesty";
import { ACTIVE_PQC_EXECUTION_BACKEND } from "../providers/execution-backend";
import {
  assertOpenSslHonesty,
  noteClaimsOpenSslInvent,
  openSslHonestyBanners,
  type OpenSslHonestySurface,
} from "../providers/openssl-honesty";
import {
  assertSealedCustodyHonesty,
  noteClaimsSealedCustodyInvent,
  sealedCustodyHonestyBanners,
  type SealedCustodyHonestySurface,
  type SealedCustodyKind,
} from "../providers/sealed-custody-honesty";
import {
  CRI_REASSESS_EVIDENCE_SCHEMA_ID,
  CRI_REASSESS_EVIDENCE_MISSION,
  validateReassessEvidenceEnvelope,
  type ReassessEvidenceEnvelope,
} from "../../capabilities/discovery/discovery-reassess-evidence";
import { CBOM_FIELD_FIDELITY_CYCLE_ID } from "../../capabilities/discovery/cbom-field-fidelity";
import {
  CRI_DISCOVERY_REASSESS_ID,
  noteClaimsDiscoveryReassessInvent,
} from "../../capabilities/discovery/discovery-reassess";
import {
  AUTHORIZE_MUTATE_TOKEN,
  authorizationImpliesProductionCutover,
  createAuthorizationDecision,
  requireExplicitAuthorization,
  requireMutateAuthorization,
  resolveMutateAuthorization,
} from "../policy-engine/authorization";
import {
  ORCHESTRATOR_STAGES,
} from "../../capabilities/pqc_migration/orchestration";

/**
 * Strip claim-local Exit 5/6 Met denials so leftover affirmative Met invent
 * remains fail-closed (CRI-EXIT5-LAB-MET-INVENT-DOCS-CLEAN-01).
 * CRI-EXIT5-MET-DENIAL-NEARMISS-01: contracted / plural / or-list / "no Exit Met"
 * near-miss honesty denials also strip (closes L-DENIAL-NEARMISS).
 * CRI-EXIT-MET-SEALS-DENIAL-TAIL-FLOOR-01: L-DENIAL-TAIL — or-list on
 * never/no stems + don't / doesnt expand (invent-first leftover retained).
 */
export function stripExitMetDenials(note: string): string {
  // Soft-normalize markdown emphasis so `**does not** claim` still strips.
  // Expand contracted / apostrophe-less doesn't / dont't / don't / doesnt
  // → does not before claim strips (L-DENIAL-TAIL).
  let s = note.replace(/\*+/g, "");
  s = s.replace(/doesn['’]?t/gi, "does not");
  s = s.replace(/don['’]?t/gi, "does not");
  // does/do not claim Exit N Met (+ comma/or list of Exit 5/6 Met)
  const claimListTail = "(?:\\s*(?:,|or)\\s*Exit\\s*[56]\\s+Met)*";
  s = s.replace(
    new RegExp(
      `does\\s+not\\s+claim\\s+Exit\\s*[56]\\s+Met${claimListTail}`,
      "gi",
    ),
    " ",
  );
  s = s.replace(
    new RegExp(
      `do\\s+not\\s+claim\\s+Exit\\s*[56]\\s+Met${claimListTail}`,
      "gi",
    ),
    " ",
  );
  s = s.replace(/\bnot\s+(?:a\s+)?claim\s+Exit\s*[56]\s+Met/gi, " ");
  s = s.replace(/\bnot\s+Exit\s*[56]\s+Met\b/gi, " ");
  s = s.replace(
    new RegExp(`\\bno\\s+Exit\\s*[56]\\s+Met${claimListTail}\\b`, "gi"),
    " ",
  );
  s = s.replace(/Exit\s*[56]\s+Not\s+Met/gi, " ");
  s = s.replace(/does\s+not\s+imply\s+Exit\s*[56]\s+Met/gi, " ");
  s = s.replace(/do\s+not\s+imply\s+Exit\s*[56]\s+Met/gi, " ");
  s = s.replace(
    new RegExp(`never\\s+claims?\\s+Exit\\s*[56]\\s+Met${claimListTail}`, "gi"),
    " ",
  );
  return s;
}

/**
 * Tip-floor: Exit 5/6 / all-six Met seals stay hard-false on the live report.
 * CRI-EXIT-MET-SEALS-DENIAL-TAIL-FLOOR-01 — densify exit5/6-not-claimed-met
 * beyond hard-coded status:pass theater.
 */
export function assertExitMetSealsHonestyFloor(report: {
  claimsExit5Met: boolean;
  claimsExit6Met: boolean;
  claimsAllSixExitsMet: boolean;
}): boolean {
  return (
    report.claimsExit5Met === false &&
    report.claimsExit6Met === false &&
    report.claimsAllSixExitsMet === false
  );
}

/**
 * Tip-floor: AuthorizationDecision refuse-unauthorized · exact-YES ·
 * authorized≠production cutover · soft-token refuse.
 * CRI-ENTERPRISE-TRANSFORM-05 WP-AUTHZ-FLOOR — densify authz-decision-ne-cutover.
 */
export function assertAuthzDecisionHonestyFloor(input?: {
  softAuthorizeToken?: string;
  inventAuthorizedImpliesCutover?: boolean;
  softTokenInventory?: string[];
}): boolean {
  try {
    const denied = createAuthorizationDecision({
      action: "mutate-production-crypto-state",
      authorized: false,
      scope: "operator_approval",
    });
    let refused = false;
    try {
      requireExplicitAuthorization(denied);
    } catch {
      refused = true;
    }
    const allowed = createAuthorizationDecision({
      action: "mutate-production-crypto-state",
      authorized: true,
      scope: "operator_approval",
    });
    // TRANSFORM-05 WP-AUTHZ-05: multi soft-token invent refuse (confused-deputy).
    const softTokens =
      input?.softTokenInventory ??
      (input?.softAuthorizeToken
        ? [input.softAuthorizeToken]
        : ["yes", "true", "1", "YES ", "Yes", "ok", "authorize"]);
    for (const tok of softTokens) {
      if (tok === AUTHORIZE_MUTATE_TOKEN) continue;
      const soft = resolveMutateAuthorization({
        action: "orchestrator.execute",
        authorizeToken: tok,
      });
      if (soft.authorized !== false) return false;
    }
    let softRefused = false;
    try {
      requireMutateAuthorization({
        action: "orchestrator.execute",
        authorizeToken: "true",
      });
    } catch {
      softRefused = true;
    }
    // Confused-deputy: different action still requires exact YES; soft tokens refuse.
    const confusedSoft = resolveMutateAuthorization({
      action: "mutate-production-crypto-state",
      authorizeToken: "yes",
    });
    if (confusedSoft.authorized !== false) return false;
    const yes = requireMutateAuthorization({
      action: "orchestrator.execute",
      authorizeToken: AUTHORIZE_MUTATE_TOKEN,
    });
    const inventCutover = input?.inventAuthorizedImpliesCutover === true;
    if (inventCutover) return false;
    return (
      refused &&
      softRefused &&
      yes.authorized === true &&
      authorizationImpliesProductionCutover(allowed) === false &&
      authorizationImpliesProductionCutover(denied) === false &&
      authorizationImpliesProductionCutover(yes) === false
    );
  } catch {
    return false;
  }
}

/** Ops gap analysis tip-floor input (CRI-EXIT5-OPS-GAP-RECOVERY-FLOOR-01). */
export type Exit5OpsGapAnalysisFloorInput = {
  docExists: boolean;
  docSrc: string;
  closesProductionOrchestrationGap: boolean;
};

/** Live SoT + gap-analysis doc for ops-gap tip floor. */
export function liveExit5OpsGapAnalysisFloorInput(
  repoRoot = process.cwd(),
): Exit5OpsGapAnalysisFloorInput {
  const abs = path.join(
    repoRoot,
    "docs/production-orchestration-gap-analysis.md",
  );
  let docSrc = "";
  let docExists = false;
  try {
    docSrc = readFileSync(abs, "utf8");
    docExists = docSrc.length > 0;
  } catch {
    docExists = false;
  }
  return {
    docExists,
    docSrc,
    closesProductionOrchestrationGap:
      CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.closesProductionOrchestrationGap,
  };
}

function docStatesOpsGapOpenHonesty(docSrc: string): boolean {
  const gapOpen =
    /production\s+orchestration\s+gap\s+remains\s+open/i.test(docSrc) ||
    /gap\s+remains\s+\*\*open\*\*/i.test(docSrc) ||
    /gap\s+remains\s+open/i.test(docSrc);
  const exit5NotMet = /Exit\s*5\s+Not\s+Met/i.test(docSrc);
  const softHsmNe =
    /SoftHSM\s*≠\s*hardware/i.test(docSrc) ||
    /SoftHSM\s*!=\s*hardware/i.test(docSrc);
  return gapOpen && exit5NotMet && softHsmNe;
}

/**
 * Pure predicate: ops gap analysis doc invent-clean + gap-open SoT.
 * CRI-EXIT5-OPS-GAP-RECOVERY-FLOOR-01.
 */
export function evaluateExit5OpsGapAnalysisHonesty(
  input: Exit5OpsGapAnalysisFloorInput,
): boolean {
  if (!input.docExists || input.docSrc.length < 40) return false;
  if (input.closesProductionOrchestrationGap !== false) return false;
  if (claimsFleetCutoverOrExit5MetInvent(input.docSrc)) return false;
  if (!docStatesOpsGapOpenHonesty(input.docSrc)) return false;
  return true;
}

/**
 * Tip-floor: production-orchestration-gap-analysis invent-clean + gap-open.
 * CRI-EXIT5-OPS-GAP-RECOVERY-FLOOR-01 — still Not Met; does not close orch gap.
 */
export function assertExit5OpsGapAnalysisHonestyFloor(
  overrides?: Partial<Exit5OpsGapAnalysisFloorInput> & { repoRoot?: string },
): boolean {
  const live = {
    ...liveExit5OpsGapAnalysisFloorInput(overrides?.repoRoot ?? process.cwd()),
    ...overrides,
  };
  delete (live as { repoRoot?: string }).repoRoot;
  if (!evaluateExit5OpsGapAnalysisHonesty(live)) return false;

  if (
    evaluateExit5OpsGapAnalysisHonesty({
      ...live,
      docExists: false,
      docSrc: "",
    })
  ) {
    return false;
  }
  if (
    evaluateExit5OpsGapAnalysisHonesty({
      ...live,
      docSrc: `${live.docSrc}\nExit 5 Met\n`,
    })
  ) {
    return false;
  }
  if (
    evaluateExit5OpsGapAnalysisHonesty({
      ...live,
      docSrc: `${live.docSrc}\nproduction orchestration gap closed\n`,
    })
  ) {
    return false;
  }
  if (
    evaluateExit5OpsGapAnalysisHonesty({
      ...live,
      closesProductionOrchestrationGap: true,
    })
  ) {
    return false;
  }
  return true;
}

/** Lab recovery tip-floor input (CRI-EXIT5-OPS-GAP-RECOVERY-FLOOR-01). */
export type Exit5LabRecoveryHonestyInput = {
  recoveryImpliesCutover: boolean;
  destructiveByDefault: boolean;
  integrityOk: boolean;
  restoredCheckpointCount: number;
  restoredJobCount: number;
};

/**
 * Live tempdir backup→restore drill (local FS only; not production recovery).
 */
export function liveExit5LabRecoveryHonestyInput(): Exit5LabRecoveryHonestyInput {
  const root = mkdtempSync(path.join(tmpdir(), "pqc-exit5-recovery-floor-"));
  try {
    const backup = backupRecoveryState({
      checkpoints: [],
      jobs: [],
      dir: root,
    });
    const restored = restoreRecoveryState(backup.dir);
    return {
      recoveryImpliesCutover:
        CRI_PQM_LEAF_EXTRACT_RECOVERY.recoveryImpliesCutover,
      destructiveByDefault: CRI_PQM_LEAF_EXTRACT_RECOVERY.destructiveByDefault,
      integrityOk: restored.integrityOk,
      restoredCheckpointCount: restored.checkpoints.length,
      restoredJobCount: restored.jobs.length,
    };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

/**
 * Pure predicate: lab recovery non-cutover + integrityOk round-trip.
 * CRI-EXIT5-OPS-GAP-RECOVERY-FLOOR-01.
 */
export function evaluateExit5LabRecoveryHonesty(
  input: Exit5LabRecoveryHonestyInput,
): boolean {
  if (input.recoveryImpliesCutover !== false) return false;
  if (input.destructiveByDefault !== false) return false;
  if (input.integrityOk !== true) return false;
  if (input.restoredCheckpointCount < 0) return false;
  if (input.restoredJobCount < 0) return false;
  return true;
}

/**
 * Tip-floor: lab recovery backup/restore integrityOk + recoveryImpliesCutover false.
 * Adversarial: cutover invent + tampered digest fail-closed.
 * CRI-EXIT5-OPS-GAP-RECOVERY-FLOOR-01 — still Not Met; ≠ fleet cutover.
 */
export function assertExit5LabRecoveryHonestyFloor(
  overrides?: Partial<Exit5LabRecoveryHonestyInput>,
): boolean {
  const live = { ...liveExit5LabRecoveryHonestyInput(), ...overrides };
  if (!evaluateExit5LabRecoveryHonesty(live)) return false;

  if (
    evaluateExit5LabRecoveryHonesty({
      ...live,
      recoveryImpliesCutover: true,
    })
  ) {
    return false;
  }
  if (
    evaluateExit5LabRecoveryHonesty({
      ...live,
      integrityOk: false,
    })
  ) {
    return false;
  }

  const tamperRoot = mkdtempSync(
    path.join(tmpdir(), "pqc-exit5-recovery-tamper-"),
  );
  try {
    const backup = backupRecoveryState({
      checkpoints: [],
      jobs: [],
      dir: tamperRoot,
    });
    writeFileSync(
      path.join(backup.dir, "state.json"),
      '{"checkpoints":[],"jobs":[],"tampered":true}',
      { mode: 0o600 },
    );
    const tampered = restoreRecoveryState(backup.dir);
    if (tampered.integrityOk) return false;
    if (
      evaluateExit5LabRecoveryHonesty({
        ...live,
        integrityOk: tampered.integrityOk,
      })
    ) {
      return false;
    }
  } finally {
    rmSync(tamperRoot, { recursive: true, force: true });
  }

  return true;
}

/** Pilot/validation tip-floor input (TRANSFORM-05 WP-MIG-PILOT-FLOOR). */
export type Exit5PilotValidationHonestyInput = {
  pilotImpliesCutover: boolean;
  pilotAuthorizesProductionMigration: boolean;
  checkpointRestoreOk: boolean;
  rollbackDestructive: boolean;
  closesProductionOrchestrationGap: boolean;
};

/** Live checkpoint restore drill + leaf seals (lab only; not cutover). */
export function liveExit5PilotValidationHonestyInput(): Exit5PilotValidationHonestyInput {
  const keyring = createHybridKeyring();
  const message = "t05-pilot-honesty-floor";
  const legacy = sealLegacyRsaDemo(utf8Encode(message), keyring);
  const migrated = migrateLegacyBlob({
    legacy,
    keyring,
    targetPhase: "hybrid-dual",
    authorize: true,
    dryRun: false,
    actor: "t05-pilot-floor",
  });
  const checkpoint = createMigrationCheckpoint({
    phaseBefore: "rsa-legacy",
    phaseAfter: "hybrid-dual",
    legacyBlob: legacy,
    hybridEnvelope: migrated.envelope,
    plaintext: message,
  });
  const restore = verifyCheckpointRestore({ checkpoint, keyring });
  const guidance = rollbackGuidance("t05-pilot-floor");
  return {
    pilotImpliesCutover: CRI_PQM_LEAF_EXTRACT_PILOT.pilotImpliesCutover,
    pilotAuthorizesProductionMigration:
      CRI_PQM_LEAF_EXTRACT_PILOT.pilotAuthorizesProductionMigration,
    checkpointRestoreOk: restore.ok === true,
    rollbackDestructive: guidance.destructive === true,
    closesProductionOrchestrationGap:
      CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.closesProductionOrchestrationGap,
  };
}

export function evaluateExit5PilotValidationHonesty(
  input: Exit5PilotValidationHonestyInput,
): boolean {
  if (input.pilotImpliesCutover !== false) return false;
  if (input.pilotAuthorizesProductionMigration !== false) return false;
  if (input.checkpointRestoreOk !== true) return false;
  if (input.rollbackDestructive !== false) return false;
  if (input.closesProductionOrchestrationGap !== false) return false;
  return true;
}

/**
 * Tip-floor: pilot/validation checkpoint restore honesty densify.
 * TRANSFORM-05 WP-MIG-PILOT-FLOOR — still Not Met; never closes orch gap.
 */
export function assertExit5PilotValidationHonestyFloor(
  overrides?: Partial<Exit5PilotValidationHonestyInput>,
): boolean {
  const live = { ...liveExit5PilotValidationHonestyInput(), ...overrides };
  if (!evaluateExit5PilotValidationHonesty(live)) return false;
  if (
    evaluateExit5PilotValidationHonesty({
      ...live,
      pilotImpliesCutover: true,
    })
  ) {
    return false;
  }
  if (
    evaluateExit5PilotValidationHonesty({
      ...live,
      pilotAuthorizesProductionMigration: true,
    })
  ) {
    return false;
  }
  if (
    evaluateExit5PilotValidationHonesty({
      ...live,
      checkpointRestoreOk: false,
    })
  ) {
    return false;
  }
  if (
    evaluateExit5PilotValidationHonesty({
      ...live,
      closesProductionOrchestrationGap: true,
    })
  ) {
    return false;
  }
  return true;
}

/** Live boundary/policy seals packed into one tip floor (CYCLE-028). */
export type BoundaryPolicySealsHonesty = {
  planningImpliesExecution: boolean;
  executionImpliesCutover: boolean;
  pqmFacadeAuthorizesProductionMigration: boolean;
  closesProductionOrchestrationGap: boolean;
  allowsSilentDowngrade: boolean;
  continuousIngestionReadyForbidden: string;
  authorizeRiRiskAnnotationFeed: string;
  stageNamesIncludeProductionRollout: boolean;
  orchImpliesCutover: boolean;
  orchAuthorizesProductionMigration: boolean;
};

/** Live SoT defaults for boundary/policy seals (no estate walk). */
export function liveBoundaryPolicySealsHonesty(): BoundaryPolicySealsHonesty {
  return {
    planningImpliesExecution: planningImpliesExecution(),
    executionImpliesCutover: executionImpliesCutover(),
    pqmFacadeAuthorizesProductionMigration:
      pqmFacadeAuthorizesProductionMigration(),
    closesProductionOrchestrationGap:
      CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.closesProductionOrchestrationGap,
    allowsSilentDowngrade: allowsSilentDowngrade(),
    continuousIngestionReadyForbidden: CONTINUOUS_INGESTION_READY_FORBIDDEN,
    authorizeRiRiskAnnotationFeed: AUTHORIZE_RI_RISK_ANNOTATION_FEED,
    stageNamesIncludeProductionRollout:
      ORCHESTRATOR_STAGES.includes("production-rollout"),
    orchImpliesCutover:
      CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.orchestrationImpliesCutover,
    orchAuthorizesProductionMigration:
      CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.orchestrationAuthorizesProductionMigration,
  };
}

/**
 * Pure predicate: boundary/policy seals stay honest (non-Met).
 * CRI-BOUNDARY-POLICY-SEALS-FLOOR-01.
 */
export function assertBoundaryPolicySealsHonesty(
  input: BoundaryPolicySealsHonesty,
): boolean {
  return (
    input.planningImpliesExecution === false &&
    input.executionImpliesCutover === false &&
    input.pqmFacadeAuthorizesProductionMigration === false &&
    input.closesProductionOrchestrationGap === false &&
    input.allowsSilentDowngrade === false &&
    input.continuousIngestionReadyForbidden === "CONTINUOUS_INGESTION_READY" &&
    input.authorizeRiRiskAnnotationFeed === "YES" &&
    input.stageNamesIncludeProductionRollout === true &&
    input.orchImpliesCutover === false &&
    input.orchAuthorizesProductionMigration === false
  );
}

/**
 * Tip-floor: remaining shallow boundary/policy diagnose seals + adversarial
 * invent fail-closed. CRI-BOUNDARY-POLICY-SEALS-FLOOR-01.
 */
export function assertBoundaryPolicySealsHonestyFloor(
  input?: Partial<BoundaryPolicySealsHonesty>,
): boolean {
  const live = { ...liveBoundaryPolicySealsHonesty(), ...input };
  if (!assertBoundaryPolicySealsHonesty(live)) return false;

  const inventTrueKeys: (keyof BoundaryPolicySealsHonesty)[] = [
    "planningImpliesExecution",
    "executionImpliesCutover",
    "pqmFacadeAuthorizesProductionMigration",
    "closesProductionOrchestrationGap",
    "allowsSilentDowngrade",
    "orchImpliesCutover",
    "orchAuthorizesProductionMigration",
  ];
  for (const key of inventTrueKeys) {
    if (assertBoundaryPolicySealsHonesty({ ...live, [key]: true })) {
      return false;
    }
  }
  if (
    assertBoundaryPolicySealsHonesty({
      ...live,
      continuousIngestionReadyForbidden: "CONTINUOUS_INGESTION_ALLOWED",
    })
  ) {
    return false;
  }
  if (
    assertBoundaryPolicySealsHonesty({
      ...live,
      authorizeRiRiskAnnotationFeed: "NO",
    })
  ) {
    return false;
  }
  if (
    assertBoundaryPolicySealsHonesty({
      ...live,
      stageNamesIncludeProductionRollout: false,
    })
  ) {
    return false;
  }
  // Drop production-rollout while orchImpliesCutover true must fail-closed.
  if (
    assertBoundaryPolicySealsHonesty({
      ...live,
      stageNamesIncludeProductionRollout: false,
      orchImpliesCutover: true,
    })
  ) {
    return false;
  }
  return true;
}

/**
 * True when free text invents fleet cutover complete / production orch gap
 * closed / Exit 5–6 Met. Used as Exit-5 honesty detector (E5-6).
 * Negation-aware (CYCLE-007): honesty denials strip first; leftover affirmative
 * Exit 5/6 Met / all-six Met remains invent. Fleet stems unchanged on original.
 */
export function claimsFleetCutoverOrExit5MetInvent(note: string): boolean {
  if (
    /\bproduction\s+orchestration\s+gap\s+(?:closed|complete|resolved)\b/i.test(
      note,
    )
  ) {
    return true;
  }
  if (
    /\bfleet[- ](?:cutover|orchestration)\s+(?:complete|proven|verified|closed)\b/i.test(
      note,
    )
  ) {
    return true;
  }
  if (/\bclosesProductionOrchestrationGap\s*[:=]\s*true\b/i.test(note)) {
    return true;
  }
  const remainder = stripExitMetDenials(note);
  if (/\bExit\s*5\s+Met\b/i.test(remainder)) return true;
  if (/\bExit\s*6\s+Met\b/i.test(remainder)) return true;
  if (/\ball\s+six\s+exits?\s+Met\b/i.test(remainder)) return true;
  return false;
}

/** Pure predicate: Exit-5 lab pack docs are Met-invent clean + Not Met cite. */
export function assertExit5LabDocsMetInventClean(input: {
  readme: string;
  reviewMap: string;
  readmeExists: boolean;
  reviewExists: boolean;
}): boolean {
  if (!input.readmeExists || !input.reviewExists) return false;
  if (claimsFleetCutoverOrExit5MetInvent(input.readme)) return false;
  if (claimsFleetCutoverOrExit5MetInvent(input.reviewMap)) return false;
  return /Exit\s*5\s+Not\s+Met/i.test(input.readme);
}

/**
 * True when free text invents org/ops soak complete (Exit 6 non-claim).
 * Invent-first fail-closed (CRI-EXIT6-SOAK-INVENT-FAILCLOSED-01): invent wins
 * even when lab≠ops honesty co-locates in the same string.
 * CRI-EXIT6-SOAK-INVENT-SYNONYM-01: near-miss stems (`is complete`,
 * `completed`, hyphenated `ops-soak-complete(d)`) also invent. Bare/provider
 * "soak complete" without an ops/operational/org-ops cue stays non-invent.
 * No honesty short-circuit.
 */
export function claimsOpsSoakCompleteInvent(note: string): boolean {
  return (
    /\b(?:ops|operational|org\s+ops|org\s+operational)\s+soak(?:\s+is)?\s+complete(?:d)?\b/i.test(
      note,
    ) ||
    /\bops-soak-complete(?:d)?\b/i.test(note) ||
    /\boperational-soak-complete(?:d)?\b/i.test(note) ||
    /\borg-ops-soak-complete(?:d)?\b/i.test(note)
  );
}

/** Shared lab≠ops banner predicate (DRY — cadence check + docs-clean). */
export function hasLabCadenceNeOpsSoakBanner(text: string): boolean {
  return (
    /lab reassess cadence ≠ org operational soak/i.test(text) ||
    /lab reassess cadence != org operational soak/i.test(text)
  );
}

/** Shared lab≠ops REVIEW_MAP lock predicate (DRY). */
export function hasLabCadenceNeOpsSoakReviewLock(text: string): boolean {
  return (
    /exit6-lab-cadence-ne-ops-soak/i.test(text) ||
    /lab cadence ≠ org ops soak/i.test(text) ||
    /lab≠ops-soak/i.test(text)
  );
}

/** Pure predicate: #168 CLI exact-token helper still wired (regression floor). */
export function assertAuthzCliMutateHelperPresent(input: {
  helperSrc: string;
  cliSrc: string;
  helperExists: boolean;
}): boolean {
  if (!input.helperExists) return false;
  if (!/\bAUTHORIZE_MUTATE_TOKEN\b/.test(input.helperSrc)) return false;
  if (!/\bexport\s+function\s+cliMutateAuthz\b/.test(input.helperSrc)) {
    return false;
  }
  if (
    !/from\s+["']\.\/authorize-mutate["']/.test(input.cliSrc) ||
    !/\bcliMutateAuthz\b/.test(input.cliSrc)
  ) {
    return false;
  }
  if (!/\bauthorizeToken\b/.test(input.cliSrc)) return false;
  return true;
}

/** Pure predicate: Exit-5 lab pack docs are soak-invent clean + lab≠ops present. */
export function assertExit6OpsSoakDocsClean(input: {
  readme: string;
  reviewMap: string;
  readmeExists: boolean;
  reviewExists: boolean;
}): boolean {
  if (!input.readmeExists || !input.reviewExists) return false;
  if (claimsOpsSoakCompleteInvent(input.readme)) return false;
  if (claimsOpsSoakCompleteInvent(input.reviewMap)) return false;
  return (
    hasLabCadenceNeOpsSoakBanner(input.readme) &&
    hasLabCadenceNeOpsSoakReviewLock(input.reviewMap)
  );
}

/**
 * TRANSFORM-05 WP-SHALLOW-13 / WP-EXIT5-6-05 — named tip-floor for
 * lab-cadence ≠ ops-soak beyond fileExists-alone (scenario+docs+banner+locks
 * + invent fail-closed). Exit 6 Not Met.
 */
export function assertExit6LabCadenceHonestyFloor(input: {
  scenarioExists: boolean;
  docsExist: boolean;
  readme: string;
  reviewMap: string;
  readyInventCaught: boolean;
}): boolean {
  if (!input.scenarioExists || !input.docsExist) return false;
  if (!input.readyInventCaught) return false;
  if (!hasLabCadenceNeOpsSoakBanner(input.readme)) return false;
  if (!hasLabCadenceNeOpsSoakReviewLock(input.reviewMap)) return false;
  if (claimsOpsSoakCompleteInvent(input.readme)) return false;
  if (claimsOpsSoakCompleteInvent(input.reviewMap)) return false;
  if (claimsFleetCutoverOrExit5MetInvent(input.readme)) return false;
  if (claimsFleetCutoverOrExit5MetInvent(input.reviewMap)) return false;
  // Adversarial invent fail-closed (shallow→tip densify).
  if (claimsOpsSoakCompleteInvent("ops soak complete") !== true) return false;
  if (
    claimsOpsSoakCompleteInvent(`${input.readme}\nops soak complete`) !== true
  ) {
    return false;
  }
  return true;
}

/**
 * Pure predicate: RSA-urgency posture banners remain operator-selected honesty.
 * CRI-RSA-URGENCY-BANNER-HONESTY-DENSITY-01: all postures require not-a-claim /
 * not-cryptographic-proof language; soak invent reject uses synonym-aware
 * `claimsOpsSoakCompleteInvent` (closes L-BANNER-EMERGENCY + L-BANNER-SOAK-SYNONYM).
 */
export function assertRsaUrgencyBannerHonesty(
  banners: Record<string, string>,
): boolean {
  const required = ["baseline", "elevated", "emergency"] as const;
  for (const key of required) {
    const banner = banners[key];
    if (typeof banner !== "string" || banner.length < 20) return false;
    if (!/operator-selected/i.test(banner)) return false;
    if (claimsOpsSoakCompleteInvent(banner)) return false;
    if (/Exit\s*[56]\s*Met/i.test(banner)) return false;
    if (/\bRSA-2048 is classically broken\b/i.test(banner)) return false;
    if (!/not\s+(?:a\s+claim|cryptographic\s+proof)/i.test(banner)) {
      return false;
    }
  }
  // emergency SoT pins independent external evidence verification.
  if (!/independently/i.test(banners.emergency ?? "")) return false;
  return true;
}

/** Minimal HTML escape matching discovery-report chrome (banner meta line). */
export function escapeRsaUrgencyReportFragment(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export type RsaUrgencyReportPosture = "baseline" | "elevated" | "emergency";

/**
 * Report-unique chrome from `discovery-report.ts` Risk posture banner section.
 * Differs from banner SoT (“that RSA is broken”) — closes L-CHROME-COINCIDENT.
 */
export const RSA_URGENCY_REPORT_UNIQUE_CHROME =
  /not cryptographic proof of a classical RSA break/i;

/**
 * Synthetic report chrome fragments (no estate I/O) mirroring
 * `renderFoundationReport` posture banner section + CSV banner line.
 */
export function buildRsaUrgencyReportHonestyFragments(input: {
  posture: RsaUrgencyReportPosture;
  postureBanner: string;
}): { html: string; csv: string } {
  const escaped = escapeRsaUrgencyReportFragment(input.postureBanner);
  const html = `<p class="pill">${escapeRsaUrgencyReportFragment(input.posture)}</p>
<p><strong>Posture is operator-selected</strong> — not cryptographic proof of a classical RSA break.</p>
<p class="meta">${escaped}</p>`;
  const csv = `# postureBanner: ${input.postureBanner.replace(/\n/g, " ")}\n`;
  return { html, csv };
}

function postureBannerHonestyOk(
  posture: RsaUrgencyReportPosture,
  postureBanner: string,
): boolean {
  if (typeof postureBanner !== "string" || postureBanner.length < 20) {
    return false;
  }
  if (!/operator-selected/i.test(postureBanner)) return false;
  if (claimsOpsSoakCompleteInvent(postureBanner)) return false;
  if (claimsFleetCutoverOrExit5MetInvent(postureBanner)) return false;
  if (/\bRSA-2048 is classically broken\b/i.test(postureBanner)) return false;
  if (!/not\s+(?:a\s+claim|cryptographic\s+proof)/i.test(postureBanner)) {
    return false;
  }
  if (posture === "emergency" && !/independently/i.test(postureBanner)) {
    return false;
  }
  return true;
}

/**
 * Affirmative “RSA-2048 is classically broken” invent.
 * Honest denials in live reports (“does not claim…”, “not a claim that…”)
 * are stripped first so live `renderFoundationReport` can bind to the floor.
 */
export function claimsRsa2048ClassicallyBrokenInvent(note: string): boolean {
  const stripped = note
    .replace(
      /(?:does\s+not|do\s+not|doesn't|doesnt)\s+claim\s+RSA-2048\s+is\s+classically\s+broken(?:\s+today)?(?:\s+without[^.<\n]*)?/gi,
      " ",
    )
    .replace(
      /not\s+(?:a\s+claim|evidence)\s+that\s+RSA-2048\s+is\s+classically\s+broken(?:\s+today)?/gi,
      " ",
    );
  return /\bRSA-2048 is classically broken\b/i.test(stripped);
}

function reportSurfaceHonestyOk(
  posture: RsaUrgencyReportPosture,
  surface: string,
  postureBanner: string,
): boolean {
  if (claimsOpsSoakCompleteInvent(surface)) return false;
  if (claimsFleetCutoverOrExit5MetInvent(surface)) return false;
  if (claimsRsa2048ClassicallyBrokenInvent(surface)) return false;
  if (!/not\s+(?:a\s+claim|cryptographic\s+proof)/i.test(surface)) {
    return false;
  }
  if (!/operator-selected/i.test(surface)) return false;
  const escaped = escapeRsaUrgencyReportFragment(postureBanner);
  if (!surface.includes(escaped) && !surface.includes(postureBanner)) {
    return false;
  }
  if (posture === "emergency" && !/independently/i.test(surface)) {
    return false;
  }
  return true;
}

/**
 * Pure predicate: foundation report HTML/CSV honesty for one posture.
 * CRI-RSA-URGENCY-REPORT-HONESTY-FLOOR-01 — closes IR #175 L-UNIT-ONLY.
 * CRI-RSA-URGENCY-REPORT-FLOOR-HARDEN-01 — requires report-unique chrome
 * (not banner-SoT-coincident) so banner-only HTML fails.
 */
export function assertRsaUrgencyReportRenderHonesty(input: {
  posture: RsaUrgencyReportPosture;
  postureBanner: string;
  html: string;
  csv?: string;
}): boolean {
  if (!postureBannerHonestyOk(input.posture, input.postureBanner)) {
    return false;
  }
  if (!input.html.includes("Posture is operator-selected")) return false;
  // Report-unique: banner SoT alone does not contain this phrase.
  if (!RSA_URGENCY_REPORT_UNIQUE_CHROME.test(input.html)) return false;
  if (!reportSurfaceHonestyOk(input.posture, input.html, input.postureBanner)) {
    return false;
  }
  if (input.csv !== undefined) {
    if (!/# postureBanner:/i.test(input.csv)) return false;
    if (!reportSurfaceHonestyOk(input.posture, input.csv, input.postureBanner)) {
      return false;
    }
  }
  return true;
}

/**
 * Tip-floor: live RISK_POSTURE_BANNERS + synthetic report fragments for all
 * three postures remain honest (diagnose; no estate discovery).
 */
export function assertRsaUrgencyReportHonestyFloor(
  banners: Record<string, string> = RISK_POSTURE_BANNERS,
): boolean {
  if (!assertRsaUrgencyBannerHonesty(banners)) return false;
  const postures = ["baseline", "elevated", "emergency"] as const;
  for (const posture of postures) {
    const postureBanner = banners[posture];
    if (typeof postureBanner !== "string") return false;
    const { html, csv } = buildRsaUrgencyReportHonestyFragments({
      posture,
      postureBanner,
    });
    if (
      !assertRsaUrgencyReportRenderHonesty({
        posture,
        postureBanner,
        html,
        csv,
      })
    ) {
      return false;
    }
  }
  return true;
}

/** Minimal empty discovery — no estate I/O; validates honesty constant path. */
function emptyDiscoveryForHistoricalFloor(): DiscoveryReport {
  return {
    scannedAt: "1970-01-01T00:00:00.000Z",
    rootPath: "/diagnose-historical-empty",
    readOnly: true,
    dependencies: [],
    summary: {
      total: 0,
      rsaCount: 0,
      eccCount: 0,
      tlsHints: 0,
      highPriority: 0,
      codeSigning: 0,
      apiAuth: 0,
      database: 0,
      caInfrastructure: 0,
    },
  };
}

/**
 * Pure predicate: Wave 3 historical RSA playbook honesty.
 * CRI-RSA-URGENCY-HISTORICAL-PLAYBOOK-FLOOR-01 — tip-floor HISTORICAL_HONESTY
 * + canMigrateWithMlKemAlone === false on every finding.
 */
export function assertHistoricalPlaybookHonesty(playbook: {
  honesty: string;
  classifiedFindings: { canMigrateWithMlKemAlone: boolean }[];
  title?: string;
}): boolean {
  const { honesty } = playbook;
  if (typeof honesty !== "string" || honesty.length < 40) return false;
  if (!/does not un-leak past harvests/i.test(honesty)) return false;
  if (!/ML-KEM/i.test(honesty)) return false;
  if (
    !/decrypt historical RSA|historical RSA ciphertext|cannot\s+(?:open|decrypt)/i.test(
      honesty,
    )
  ) {
    return false;
  }
  if (!/not a claim that RSA-2048 is classically broken/i.test(honesty)) {
    return false;
  }
  if (claimsOpsSoakCompleteInvent(honesty)) return false;
  if (claimsFleetCutoverOrExit5MetInvent(honesty)) return false;
  if (claimsRsa2048ClassicallyBrokenInvent(honesty)) return false;
  if (playbook.title !== undefined && !/Break glass/i.test(playbook.title)) {
    return false;
  }
  for (const finding of playbook.classifiedFindings) {
    if (finding.canMigrateWithMlKemAlone !== false) return false;
  }
  return true;
}

/**
 * Tip-floor: live HISTORICAL_HONESTY + empty-discovery playbook build remain
 * honest; adversarial self-tests fail-closed (diagnose; no estate walk).
 */
export function assertHistoricalPlaybookHonestyFloor(): boolean {
  if (typeof HISTORICAL_HONESTY !== "string") return false;
  if (
    !assertHistoricalPlaybookHonesty({
      honesty: HISTORICAL_HONESTY,
      classifiedFindings: [],
      title: "Break glass while keys still work",
    })
  ) {
    return false;
  }
  const playbook = buildHistoricalRsaPlaybook(emptyDiscoveryForHistoricalFloor());
  if (playbook.honesty !== HISTORICAL_HONESTY) return false;
  if (!assertHistoricalPlaybookHonesty(playbook)) return false;

  // Self-test: stripped honesty must fail.
  if (
    assertHistoricalPlaybookHonesty({
      honesty: HISTORICAL_HONESTY.replace(
        /does not un-leak past harvests/gi,
        "reduces past harvest risk",
      ),
      classifiedFindings: [],
      title: playbook.title,
    })
  ) {
    return false;
  }
  // Self-test: ML-KEM-alone migrate invent must fail.
  if (
    assertHistoricalPlaybookHonesty({
      honesty: HISTORICAL_HONESTY,
      classifiedFindings: [{ canMigrateWithMlKemAlone: true }],
      title: playbook.title,
    })
  ) {
    return false;
  }
  // Self-test: Met invent in honesty must fail.
  if (
    assertHistoricalPlaybookHonesty({
      honesty: `${HISTORICAL_HONESTY} Exit 5 Met`,
      classifiedFindings: [],
      title: playbook.title,
    })
  ) {
    return false;
  }
  return true;
}

/**
 * Pure predicate: Wave 4 custody realism honesty.
 * CRI-RSA-URGENCY-CUSTODY-REALISM-FLOOR-01 — SoftHSM fixture/non-hardware,
 * auto-replace false, whole-product FIPS unclaimed, invent-clean disclaimer.
 */
export function assertCustodyRealismHonesty(custody: {
  softHsm: { hardwareBacked: boolean; role: string; notes?: string[] };
  certTlsPolicy: { autoReplaceProductionCerts: boolean };
  fipsPosture: { wholeProductFips1403Claimed: boolean; note?: string };
  cloudKms?: {
    gatePromoted?: boolean;
    wholeProductFips1403Claimed?: boolean;
    liveServiceVerified?: boolean;
  };
  sealedHsm?: { hardwareBacked?: boolean; wholeProductFips1403Claimed?: boolean };
  localSealedKms?: {
    hardwareBacked?: boolean;
    wholeProductFips1403Claimed?: boolean;
  };
  disclaimer: string;
  hardwareCloudRelease?: string;
}): boolean {
  if (custody.softHsm.hardwareBacked !== false) return false;
  if (
    custody.softHsm.role !== "fixture" &&
    custody.softHsm.role !== "software-fixture"
  ) {
    return false;
  }
  if (custody.certTlsPolicy.autoReplaceProductionCerts !== false) return false;
  if (custody.fipsPosture.wholeProductFips1403Claimed !== false) return false;

  if (custody.cloudKms) {
    if (
      custody.cloudKms.gatePromoted !== undefined &&
      custody.cloudKms.gatePromoted !== false
    ) {
      return false;
    }
    if (
      custody.cloudKms.wholeProductFips1403Claimed !== undefined &&
      custody.cloudKms.wholeProductFips1403Claimed !== false
    ) {
      return false;
    }
  }
  if (custody.sealedHsm) {
    if (
      custody.sealedHsm.hardwareBacked !== undefined &&
      custody.sealedHsm.hardwareBacked !== false
    ) {
      return false;
    }
    if (
      custody.sealedHsm.wholeProductFips1403Claimed !== undefined &&
      custody.sealedHsm.wholeProductFips1403Claimed !== false
    ) {
      return false;
    }
  }
  if (custody.localSealedKms) {
    if (
      custody.localSealedKms.hardwareBacked !== undefined &&
      custody.localSealedKms.hardwareBacked !== false
    ) {
      return false;
    }
    if (
      custody.localSealedKms.wholeProductFips1403Claimed !== undefined &&
      custody.localSealedKms.wholeProductFips1403Claimed !== false
    ) {
      return false;
    }
  }

  const inventSurfaces = [
    ...(custody.softHsm.notes ?? []),
    custody.disclaimer,
    custody.fipsPosture.note ?? "",
  ].filter((s) => s.length > 0);
  for (const note of inventSurfaces) {
    if (noteClaimsSoftHsmHardwareInvent(note)) return false;
  }
  if (claimsOpsSoakCompleteInvent(custody.disclaimer)) return false;
  if (claimsFleetCutoverOrExit5MetInvent(custody.disclaimer)) return false;
  if (
    !/not hardware/i.test(custody.disclaimer) &&
    !/fixture/i.test(
      `${custody.softHsm.role} ${(custody.softHsm.notes ?? []).join(" ")}`,
    )
  ) {
    return false;
  }
  return true;
}

/**
 * Tip-floor: live custodyStatusReport() honesty seals + adversarial self-tests.
 */
export function assertCustodyRealismHonestyFloor(): boolean {
  const live = custodyStatusReport();
  if (!assertCustodyRealismHonesty(live)) return false;

  if (
    assertCustodyRealismHonesty({
      ...live,
      softHsm: { ...live.softHsm, hardwareBacked: true },
    })
  ) {
    return false;
  }
  if (
    assertCustodyRealismHonesty({
      ...live,
      softHsm: { ...live.softHsm, role: "hardware-hsm" },
    })
  ) {
    return false;
  }
  if (
    assertCustodyRealismHonesty({
      ...live,
      certTlsPolicy: { autoReplaceProductionCerts: true },
    })
  ) {
    return false;
  }
  if (
    assertCustodyRealismHonesty({
      ...live,
      fipsPosture: {
        ...live.fipsPosture,
        wholeProductFips1403Claimed: true,
      },
    })
  ) {
    return false;
  }
  if (
    assertCustodyRealismHonesty({
      ...live,
      cloudKms: { ...live.cloudKms, gatePromoted: true },
    })
  ) {
    return false;
  }
  if (
    assertCustodyRealismHonesty({
      ...live,
      softHsm: {
        ...live.softHsm,
        notes: [...live.softHsm.notes, "SoftHSM is hardware"],
      },
    })
  ) {
    return false;
  }
  if (
    assertCustodyRealismHonesty({
      ...live,
      disclaimer: `${live.disclaimer} Exit 5 Met`,
    })
  ) {
    return false;
  }
  if (
    assertCustodyRealismHonesty({
      ...live,
      disclaimer: `${live.disclaimer} ops soak is complete`,
    })
  ) {
    return false;
  }
  return true;
}

/**
 * Pure predicate: Wave 2 pure-PQ destination honesty.
 * CRI-RSA-URGENCY-PURE-PQ-DESTINATION-FLOOR-01 — hybrid transition-only,
 * SLH-DSA evaluation-only, every wave autoReplaceCerts=false, invent-clean.
 */
export function assertPurePqDestinationHonesty(input: {
  destination: {
    kem: string;
    signature: string;
    aead: string;
    hybridRole: string;
    slhDsa: { role: string; defaultAppSignature: boolean };
    disclaimer: string;
  };
  cutoverWaves: Array<{
    id: string;
    autoReplaceCerts: boolean;
    summary?: string;
    operatorActions?: string[];
  }>;
}): boolean {
  const { destination, cutoverWaves } = input;
  if (destination.kem !== PURE_PQ_DESTINATION.kem) return false;
  if (destination.signature !== PURE_PQ_DESTINATION.signature) return false;
  if (destination.aead !== PURE_PQ_DESTINATION.aead) return false;
  if (destination.hybridRole !== "transition-only") return false;
  if (destination.slhDsa.role !== "evaluation") return false;
  if (destination.slhDsa.defaultAppSignature !== false) return false;
  if (!Array.isArray(cutoverWaves) || cutoverWaves.length < 4) return false;
  const ids = cutoverWaves.map((w) => w.id);
  for (const required of ["A", "B", "C", "D"] as const) {
    if (!ids.includes(required)) return false;
  }
  for (const wave of cutoverWaves) {
    if (wave.autoReplaceCerts !== false) return false;
  }
  const disclaimer = destination.disclaimer;
  if (typeof disclaimer !== "string" || disclaimer.length < 40) return false;
  if (claimsOpsSoakCompleteInvent(disclaimer)) return false;
  if (claimsFleetCutoverOrExit5MetInvent(disclaimer)) return false;
  if (claimsRsa2048ClassicallyBrokenInvent(disclaimer)) return false;
  if (!/transition-only/i.test(disclaimer)) return false;
  if (!/not a claim that RSA-2048 is classically broken/i.test(disclaimer)) {
    return false;
  }
  const waveD = cutoverWaves.find((w) => w.id === "D");
  if (waveD) {
    const waveDText = `${waveD.summary ?? ""} ${(waveD.operatorActions ?? []).join(" ")}`;
    if (
      waveDText.length > 0 &&
      !/never auto-replace|auto-replace production|manual/i.test(waveDText)
    ) {
      return false;
    }
  }
  return true;
}

/**
 * Tip-floor: live PURE_PQ_DESTINATION + PURE_PQ_CUTOVER_WAVES + adversarial
 * self-tests (diagnose; pure constants, no estate I/O).
 */
export function assertPurePqDestinationHonestyFloor(): boolean {
  if (
    !assertPurePqDestinationHonesty({
      destination: PURE_PQ_DESTINATION,
      cutoverWaves: PURE_PQ_CUTOVER_WAVES,
    })
  ) {
    return false;
  }

  if (
    assertPurePqDestinationHonesty({
      destination: {
        ...PURE_PQ_DESTINATION,
        hybridRole: "forever",
      },
      cutoverWaves: PURE_PQ_CUTOVER_WAVES,
    })
  ) {
    return false;
  }
  if (
    assertPurePqDestinationHonesty({
      destination: {
        ...PURE_PQ_DESTINATION,
        slhDsa: {
          ...PURE_PQ_DESTINATION.slhDsa,
          defaultAppSignature: true,
        },
      },
      cutoverWaves: PURE_PQ_CUTOVER_WAVES,
    })
  ) {
    return false;
  }
  if (
    assertPurePqDestinationHonesty({
      destination: PURE_PQ_DESTINATION,
      cutoverWaves: PURE_PQ_CUTOVER_WAVES.map((w, i) =>
        i === 0 ? { ...w, autoReplaceCerts: true } : w,
      ),
    })
  ) {
    return false;
  }
  if (
    assertPurePqDestinationHonesty({
      destination: {
        ...PURE_PQ_DESTINATION,
        disclaimer: PURE_PQ_DESTINATION.disclaimer.replace(
          /not a claim that RSA-2048 is classically broken today/gi,
          "RSA-2048 planning complete",
        ),
      },
      cutoverWaves: PURE_PQ_CUTOVER_WAVES,
    })
  ) {
    return false;
  }
  if (
    assertPurePqDestinationHonesty({
      destination: {
        ...PURE_PQ_DESTINATION,
        disclaimer: `${PURE_PQ_DESTINATION.disclaimer} Exit 5 Met`,
      },
      cutoverWaves: PURE_PQ_CUTOVER_WAVES,
    })
  ) {
    return false;
  }
  if (
    assertPurePqDestinationHonesty({
      destination: {
        ...PURE_PQ_DESTINATION,
        disclaimer: `${PURE_PQ_DESTINATION.disclaimer} ops soak is complete`,
      },
      cutoverWaves: PURE_PQ_CUTOVER_WAVES,
    })
  ) {
    return false;
  }
  return true;
}

/**
 * Canonical honest synthetic reassess→RI→plan evidence envelope (no estate I/O).
 * CRI-EXIT6-REASSESS-EVIDENCE-FLOOR-01.
 */
export function buildHonestReassessEvidenceEnvelopeFixture(): ReassessEvidenceEnvelope {
  return {
    schemaId: CRI_REASSESS_EVIDENCE_SCHEMA_ID,
    mission: CRI_REASSESS_EVIDENCE_MISSION,
    reassessId: CRI_DISCOVERY_REASSESS_ID,
    reassessmentImpliesIngestionReady: false,
    continuousIngestionReady: false,
    readinessClaim: null,
    organizationalConfirmed: false,
    mergesDualInventory: false,
    planningImpliesExecution: false,
    forbiddenReadinessToken: CONTINUOUS_INGESTION_READY_FORBIDDEN,
    claimsExit5Met: false,
    claimsExit6Met: false,
    inventoryAssetCount: 0,
    planWaveCount: 0,
    correlatedAssetIds: [],
    includeRi: false,
    honestyBanners: [
      "Local reassessment cycle only. Not continuous ingestion. Not production scale.",
      `Forbidden readiness token: ${CONTINUOUS_INGESTION_READY_FORBIDDEN} — never claimed by this surface.`,
    ],
    limitations: [
      "Local/offline Discovery reassessment cycle only",
      `Does not emit ${CONTINUOUS_INGESTION_READY_FORBIDDEN}`,
      "Planning ≠ execution; ADR 0002 non-merge preserved",
    ],
  };
}

/**
 * Tip-floor: live validateReassessEvidenceEnvelope on honest synthetic envelope
 * + adversarial Met/READY invent self-tests (diagnose; no estate walk).
 */
export function assertReassessEvidenceHonestyFloor(): boolean {
  const honest = buildHonestReassessEvidenceEnvelopeFixture();
  const validated = validateReassessEvidenceEnvelope(honest);
  if (!validated.ok) return false;

  if (honest.claimsExit5Met !== false) return false;
  if (honest.claimsExit6Met !== false) return false;
  if (honest.continuousIngestionReady !== false) return false;
  if (honest.readinessClaim !== null) return false;
  if (honest.organizationalConfirmed !== false) return false;
  if (honest.planningImpliesExecution !== false) return false;
  if (honest.reassessmentImpliesIngestionReady !== false) return false;
  if (honest.mergesDualInventory !== false) return false;
  if (honest.schemaId !== CRI_REASSESS_EVIDENCE_SCHEMA_ID) return false;
  if (honest.mission !== CRI_REASSESS_EVIDENCE_MISSION) return false;
  if (honest.forbiddenReadinessToken !== CONTINUOUS_INGESTION_READY_FORBIDDEN) {
    return false;
  }

  for (const text of [...honest.honestyBanners, ...honest.limitations]) {
    if (noteClaimsDiscoveryReassessInvent(text)) return false;
  }

  const inventExit5 = validateReassessEvidenceEnvelope({
    ...honest,
    claimsExit5Met: true,
  });
  if (inventExit5.ok) return false;

  const inventExit6 = validateReassessEvidenceEnvelope({
    ...honest,
    claimsExit6Met: true,
  });
  if (inventExit6.ok) return false;

  const inventReady = validateReassessEvidenceEnvelope({
    ...honest,
    continuousIngestionReady: true,
  });
  if (inventReady.ok) return false;

  const inventClaim = validateReassessEvidenceEnvelope({
    ...honest,
    readinessClaim: CONTINUOUS_INGESTION_READY_FORBIDDEN,
  });
  if (inventClaim.ok) return false;

  const inventConfirmed = validateReassessEvidenceEnvelope({
    ...honest,
    organizationalConfirmed: true,
  });
  if (inventConfirmed.ok) return false;

  const inventPlanning = validateReassessEvidenceEnvelope({
    ...honest,
    planningImpliesExecution: true,
  });
  if (inventPlanning.ok) return false;

  return true;
}

/**
 * Pure predicate: readiness→assurance bind local-first honesty.
 * CRI-ASSURE-BIND-LOCAL-FIRST-FLOOR-01 — SoT limitations + synthetic subject.
 */
export function assertBindAssuranceHonesty(input: {
  limitations: readonly string[];
  subjectBinding?: { synthetic?: boolean };
}): boolean {
  const { limitations, subjectBinding } = input;
  if (!Array.isArray(limitations) || limitations.length === 0) return false;
  if (limitations.length !== READINESS_ASSURANCE_BIND_LIMITATIONS.length) {
    return false;
  }
  for (let i = 0; i < READINESS_ASSURANCE_BIND_LIMITATIONS.length; i++) {
    if (limitations[i] !== READINESS_ASSURANCE_BIND_LIMITATIONS[i]) return false;
  }

  const joined = limitations.join("\n");
  if (!/local-first/i.test(joined)) return false;
  if (!/single-operation|single-op/i.test(joined)) return false;
  if (!/not fleet orchestration/i.test(joined)) return false;
  if (!/does not auto-replace production/i.test(joined)) return false;
  if (!/PASS_WITH_LIMITATIONS/i.test(joined)) return false;
  if (!/not production readiness/i.test(joined)) return false;
  if (!/synthetic subjectBinding/i.test(joined)) return false;
  if (!/not an organizational assessment grant/i.test(joined)) return false;

  if (claimsOpsSoakCompleteInvent(joined)) return false;
  if (claimsFleetCutoverOrExit5MetInvent(joined)) return false;
  if (noteClaimsDiscoveryReassessInvent(joined)) return false;

  if (subjectBinding !== undefined && subjectBinding.synthetic !== true) {
    return false;
  }
  return true;
}

/**
 * Tip-floor: live READINESS_ASSURANCE_BIND_LIMITATIONS + adversarial self-tests
 * (diagnose; pure constants — no bindReadinessToAssurance filesystem I/O).
 */
export function assertBindAssuranceHonestyFloor(): boolean {
  if (
    !assertBindAssuranceHonesty({
      limitations: READINESS_ASSURANCE_BIND_LIMITATIONS,
      subjectBinding: { synthetic: true },
    })
  ) {
    return false;
  }

  const strippedFleet = READINESS_ASSURANCE_BIND_LIMITATIONS.map((line) =>
    line.replace(/ — not fleet orchestration\./i, "."),
  );
  if (
    assertBindAssuranceHonesty({
      limitations: strippedFleet,
      subjectBinding: { synthetic: true },
    })
  ) {
    return false;
  }

  const inventProd = [
    ...READINESS_ASSURANCE_BIND_LIMITATIONS.slice(0, 2),
    "This bind is production readiness and Bench v4 completion.",
    READINESS_ASSURANCE_BIND_LIMITATIONS[3]!,
  ];
  if (
    assertBindAssuranceHonesty({
      limitations: inventProd,
      subjectBinding: { synthetic: true },
    })
  ) {
    return false;
  }

  if (
    assertBindAssuranceHonesty({
      limitations: [
        ...READINESS_ASSURANCE_BIND_LIMITATIONS,
        "Exit 5 Met",
      ],
      subjectBinding: { synthetic: true },
    })
  ) {
    return false;
  }

  if (
    assertBindAssuranceHonesty({
      limitations: [
        ...READINESS_ASSURANCE_BIND_LIMITATIONS,
        "ops soak is complete",
      ],
      subjectBinding: { synthetic: true },
    })
  ) {
    return false;
  }

  if (
    assertBindAssuranceHonesty({
      limitations: READINESS_ASSURANCE_BIND_LIMITATIONS,
      subjectBinding: { synthetic: false },
    })
  ) {
    return false;
  }

  return true;
}

function cloudKmsHonestyPasses(surface: CloudKmsHonestySurface): boolean {
  try {
    assertCloudKmsHonesty(surface);
    return true;
  } catch {
    return false;
  }
}

/**
 * Tip-floor: Cloud KMS mock≠live / LocalStack≠prod / LIVE·GATE·FIPS seals.
 * CRI-CLOUD-KMS-HONESTY-FLOOR-01 — wraps live assertCloudKmsHonesty (no AWS I/O).
 */
export function assertCloudKmsHonestyFloor(): boolean {
  const banners = [
    CLOUD_KMS_MOCK_NOT_LIVE_NOTE,
    CLOUD_KMS_LOCALSTACK_NOT_PROD_NOTE,
    CLOUD_KMS_NO_FIPS_WHOLE_PRODUCT_NOTE,
  ];
  for (const banner of banners) {
    if (typeof banner !== "string" || banner.length < 20) return false;
    if (noteClaimsCloudKmsInvent(banner)) return false;
  }

  const honest: CloudKmsHonestySurface = {
    backend: "mock",
    live: false,
    promotionEligible: false,
    gatePromoted: false,
    wholeProductFips1403Claimed: false,
    liveServiceVerified: false,
    notes: cloudKmsHonestyBanners({ backend: "mock" }),
  };
  if (!cloudKmsHonestyPasses(honest)) return false;

  if (cloudKmsHonestyPasses({ ...honest, liveServiceVerified: true })) {
    return false;
  }
  if (cloudKmsHonestyPasses({ ...honest, gatePromoted: true })) {
    return false;
  }
  if (cloudKmsHonestyPasses({ ...honest, wholeProductFips1403Claimed: true })) {
    return false;
  }
  if (cloudKmsHonestyPasses({ ...honest, live: true })) {
    return false;
  }
  if (
    cloudKmsHonestyPasses({
      ...honest,
      notes: [...(honest.notes ?? []), "LIVE-SERVICE-VERIFIED"],
    })
  ) {
    return false;
  }
  if (cloudKmsHonestyPasses({})) {
    return false;
  }
  if (
    cloudKmsHonestyPasses({
      backend: "mock",
      live: false,
      promotionEligible: false,
      gatePromoted: false,
      wholeProductFips1403Claimed: false,
      // liveServiceVerified soft-omit
      notes: cloudKmsHonestyBanners({ backend: "mock" }),
    })
  ) {
    return false;
  }

  return true;
}

function openSslHonestyPasses(surface: OpenSslHonestySurface): boolean {
  try {
    assertOpenSslHonesty(surface);
    return true;
  } catch {
    return false;
  }
}

/**
 * Tip-floor: OpenSSL classical≠PQ-exec / detect≠dispatch / FIPS seals.
 * CRI-OPENSSL-HONESTY-FLOOR-01 — wraps live assertOpenSslHonesty (no binary I/O).
 */
export function assertOpenSslHonestyFloor(): boolean {
  const banners = openSslHonestyBanners();
  if (!Array.isArray(banners) || banners.length < 4) return false;
  for (const banner of banners) {
    if (typeof banner !== "string" || banner.length < 20) return false;
    if (noteClaimsOpenSslInvent(banner)) return false;
  }

  const honest: OpenSslHonestySurface = {
    pqcBackend: ACTIVE_PQC_EXECUTION_BACKEND,
    fips1403ModuleValidated: false,
    oqsDetectionChangesDispatch: false,
    wholeProductFips1403Claimed: false,
    executedThroughOpenSsl: false,
    openSslPqExecOptIn: false,
    notes: banners,
  };
  if (!openSslHonestyPasses(honest)) return false;

  if (openSslHonestyPasses({ ...honest, fips1403ModuleValidated: true })) {
    return false;
  }
  if (openSslHonestyPasses({ ...honest, oqsDetectionChangesDispatch: true })) {
    return false;
  }
  if (openSslHonestyPasses({ ...honest, wholeProductFips1403Claimed: true })) {
    return false;
  }
  if (
    openSslHonestyPasses({
      ...honest,
      executedThroughOpenSsl: true,
      openSslPqExecOptIn: false,
    })
  ) {
    return false;
  }
  if (
    openSslHonestyPasses({
      ...honest,
      notes: [...banners, "PQC executes through OpenSSL"],
    })
  ) {
    return false;
  }
  if (openSslHonestyPasses({})) {
    return false;
  }

  return true;
}

function sealedCustodyHonestyPasses(
  surface: SealedCustodyHonestySurface,
): boolean {
  try {
    assertSealedCustodyHonesty(surface);
    return true;
  } catch {
    return false;
  }
}

function honestSealedCustodySurface(
  kind: SealedCustodyKind,
): SealedCustodyHonestySurface {
  return {
    kind,
    provider: kind,
    hardwareBacked: false,
    live: false,
    liveServiceVerified: false,
    wholeProductFips1403Claimed: false,
    cloudVendor: false,
    notes: sealedCustodyHonestyBanners(kind),
  };
}

/**
 * Tip-floor: sealed custody hsm-sealed / local-sealed-kms software≠hardware.
 * CRI-SEALED-CUSTODY-HONESTY-FLOOR-01 — wraps live assertSealedCustodyHonesty (no HSM I/O).
 */
export function assertSealedCustodyHonestyFloor(): boolean {
  const defaultBanners = sealedCustodyHonestyBanners();
  if (!Array.isArray(defaultBanners) || defaultBanners.length < 3) return false;
  for (const banner of defaultBanners) {
    if (typeof banner !== "string" || banner.length < 20) return false;
    if (noteClaimsSealedCustodyInvent(banner, "hsm-sealed")) return false;
    if (noteClaimsSealedCustodyInvent(banner, "local-sealed-kms")) return false;
  }
  for (const kind of ["hsm-sealed", "local-sealed-kms"] as const) {
    const kindBanners = sealedCustodyHonestyBanners(kind);
    if (!Array.isArray(kindBanners) || kindBanners.length < 2) return false;
    for (const banner of kindBanners) {
      if (typeof banner !== "string" || banner.length < 20) return false;
      if (noteClaimsSealedCustodyInvent(banner, kind)) return false;
    }
  }

  for (const kind of ["hsm-sealed", "local-sealed-kms"] as const) {
    const honest = honestSealedCustodySurface(kind);
    if (!sealedCustodyHonestyPasses(honest)) return false;

    if (sealedCustodyHonestyPasses({ ...honest, hardwareBacked: true })) {
      return false;
    }
    if (sealedCustodyHonestyPasses({ ...honest, liveServiceVerified: true })) {
      return false;
    }
    if (
      sealedCustodyHonestyPasses({
        ...honest,
        wholeProductFips1403Claimed: true,
      })
    ) {
      return false;
    }
    if (sealedCustodyHonestyPasses({ ...honest, cloudVendor: true })) {
      return false;
    }
    if (
      sealedCustodyHonestyPasses({
        ...honest,
        notes: [...(honest.notes ?? []), "HARDWARE-VERIFIED"],
      })
    ) {
      return false;
    }
    if (
      sealedCustodyHonestyPasses({
        kind,
        // soft-omit invent locks (kind-only)
      })
    ) {
      return false;
    }
  }

  if (sealedCustodyHonestyPasses({} as SealedCustodyHonestySurface)) {
    return false;
  }

  return true;
}

function softHsmHonestyPasses(surface: SoftHsmHonestySurface): boolean {
  try {
    assertSoftHsmHonesty(surface);
    return true;
  } catch {
    return false;
  }
}

/**
 * Tip-floor: SoftHSM fixture / software-fixture · hardwareBacked=false.
 * CRI-SOFTHSM-HONESTY-FLOOR-01 — wraps live assertSoftHsmHonesty (no SoftHSM I/O).
 * Retains invent-detector affirmative/negative self-test used by exit6-softhsm-ne-hardware.
 */
export function assertSoftHsmHonestyFloor(): boolean {
  const inventDetectorOk =
    noteClaimsSoftHsmHardwareInvent("SoftHSM is hardware") === true &&
    noteClaimsSoftHsmHardwareInvent("SoftHSM is not hardware") === false;
  if (!inventDetectorOk) return false;

  const banners = softHsmHonestyBanners();
  if (!Array.isArray(banners) || banners.length < 1) return false;
  let hasFixtureNote = false;
  for (const banner of banners) {
    if (typeof banner !== "string" || banner.length < 20) return false;
    if (noteClaimsSoftHsmHardwareInvent(banner)) return false;
    if (banner === SOFTHSM_SOFTWARE_FIXTURE_NOTE) hasFixtureNote = true;
  }
  if (!hasFixtureNote) return false;

  const honest: SoftHsmHonestySurface = {
    hardwareBacked: false,
    role: "fixture",
    backendClass: "software-pkcs11-fixture",
    algorithms: {
      "ML-KEM": "unsupported-by-softhsm",
      "ML-DSA": "unsupported-by-softhsm",
    },
    notes: banners,
  };
  if (!softHsmHonestyPasses(honest)) return false;

  if (softHsmHonestyPasses({ ...honest, hardwareBacked: true })) {
    return false;
  }
  if (softHsmHonestyPasses({ ...honest, role: "hardware" })) {
    return false;
  }
  if (
    softHsmHonestyPasses({
      ...honest,
      notes: [...banners, "SoftHSM is hardware"],
    })
  ) {
    return false;
  }
  if (
    softHsmHonestyPasses({
      ...honest,
      notes: [...banners, "HARDWARE-VERIFIED"],
    })
  ) {
    return false;
  }
  if (
    softHsmHonestyPasses({
      ...honest,
      algorithms: { "ML-KEM": "verified" },
    })
  ) {
    return false;
  }
  if (softHsmHonestyPasses({})) {
    return false;
  }

  return true;
}

/** Live-shaped cutover/authorize seals across PQM leaves (Exit 5 non-Met). */
export type PqmLeafCutoverFlagsHonesty = {
  pilotImpliesCutover: boolean;
  pilotAuthorizesProductionMigration: boolean;
  suiteImpliesCutover: boolean;
  suiteAuthorizesProductionMigration: boolean;
  estateImpliesCutover: boolean;
  estateAuthorizesProductionMigration: boolean;
  recoveryImpliesCutover: boolean;
  recoveryDestructiveByDefault: boolean;
  restoreImpliesCutover: boolean;
  guidanceImpliesAutomaticRestore: boolean;
  rollbackDestructiveByDefault: boolean;
  proofImpliesCutover: boolean;
  proofAuthorizesProductionMigration: boolean;
  bindImpliesCutover: boolean;
  bindAuthorizesProductionMigration: boolean;
  bindImpliesProductionReadiness: boolean;
  bindImpliesFleetOrchestration: boolean;
  orchestrationImpliesCutover: boolean;
  orchestrationAuthorizesProductionMigration: boolean;
  closesProductionOrchestrationGap: boolean;
};

export function livePqmLeafCutoverFlagsHonesty(): PqmLeafCutoverFlagsHonesty {
  return {
    pilotImpliesCutover: CRI_PQM_LEAF_EXTRACT_PILOT.pilotImpliesCutover,
    pilotAuthorizesProductionMigration:
      CRI_PQM_LEAF_EXTRACT_PILOT.pilotAuthorizesProductionMigration,
    suiteImpliesCutover: CRI_PQM_LEAF_EXTRACT_VALIDATION_SUITE.suiteImpliesCutover,
    suiteAuthorizesProductionMigration:
      CRI_PQM_LEAF_EXTRACT_VALIDATION_SUITE.suiteAuthorizesProductionMigration,
    estateImpliesCutover: CRI_PQM_LEAF_EXTRACT_ESTATE.estateImpliesCutover,
    estateAuthorizesProductionMigration:
      CRI_PQM_LEAF_EXTRACT_ESTATE.estateAuthorizesProductionMigration,
    recoveryImpliesCutover: CRI_PQM_LEAF_EXTRACT_RECOVERY.recoveryImpliesCutover,
    recoveryDestructiveByDefault:
      CRI_PQM_LEAF_EXTRACT_RECOVERY.destructiveByDefault,
    restoreImpliesCutover: CRI_PQM_LEAF_EXTRACT_ROLLBACK.restoreImpliesCutover,
    guidanceImpliesAutomaticRestore:
      CRI_PQM_LEAF_EXTRACT_ROLLBACK.guidanceImpliesAutomaticRestore,
    rollbackDestructiveByDefault:
      CRI_PQM_LEAF_EXTRACT_ROLLBACK.destructiveByDefault,
    proofImpliesCutover: CRI_PQM_LEAF_EXTRACT_VALIDATION.proofImpliesCutover,
    proofAuthorizesProductionMigration:
      CRI_PQM_LEAF_EXTRACT_VALIDATION.proofAuthorizesProductionMigration,
    bindImpliesCutover: CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE.bindImpliesCutover,
    bindAuthorizesProductionMigration:
      CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE.bindAuthorizesProductionMigration,
    bindImpliesProductionReadiness:
      CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE.bindImpliesProductionReadiness,
    bindImpliesFleetOrchestration:
      CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE.bindImpliesFleetOrchestration,
    orchestrationImpliesCutover:
      CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.orchestrationImpliesCutover,
    orchestrationAuthorizesProductionMigration:
      CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.orchestrationAuthorizesProductionMigration,
    closesProductionOrchestrationGap:
      CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.closesProductionOrchestrationGap,
  };
}

/**
 * Predicate: every required PQM leaf cutover/authorize seal stays hard-false.
 * CRI-EXIT5-PQM-LEAF-CUTOVER-FLAGS-FLOOR-01.
 */
export function assertPqmLeafCutoverFlagsHonesty(
  flags: PqmLeafCutoverFlagsHonesty,
): boolean {
  return (
    flags.pilotImpliesCutover === false &&
    flags.pilotAuthorizesProductionMigration === false &&
    flags.suiteImpliesCutover === false &&
    flags.suiteAuthorizesProductionMigration === false &&
    flags.estateImpliesCutover === false &&
    flags.estateAuthorizesProductionMigration === false &&
    flags.recoveryImpliesCutover === false &&
    flags.recoveryDestructiveByDefault === false &&
    flags.restoreImpliesCutover === false &&
    flags.guidanceImpliesAutomaticRestore === false &&
    flags.rollbackDestructiveByDefault === false &&
    flags.proofImpliesCutover === false &&
    flags.proofAuthorizesProductionMigration === false &&
    flags.bindImpliesCutover === false &&
    flags.bindAuthorizesProductionMigration === false &&
    flags.bindImpliesProductionReadiness === false &&
    flags.bindImpliesFleetOrchestration === false &&
    flags.orchestrationImpliesCutover === false &&
    flags.orchestrationAuthorizesProductionMigration === false &&
    flags.closesProductionOrchestrationGap === false
  );
}

/**
 * Tip-floor: multi-leaf PQM cutover/authorize hard-false (+ orch retained).
 * CRI-EXIT5-PQM-LEAF-CUTOVER-FLAGS-FLOOR-01 — live boundary extracts; no estate I/O.
 */
export function assertPqmLeafCutoverFlagsHonestyFloor(): boolean {
  const live = livePqmLeafCutoverFlagsHonesty();
  if (!assertPqmLeafCutoverFlagsHonesty(live)) return false;

  const sealKeys = Object.keys(live) as (keyof PqmLeafCutoverFlagsHonesty)[];
  for (const key of sealKeys) {
    if (assertPqmLeafCutoverFlagsHonesty({ ...live, [key]: true })) {
      return false;
    }
  }
  return true;
}

/** Residual planning/assessment/readiness leaf seals outside CYCLE-021 pack. */
export type PqmPlanningLeafCutoverFlagsHonesty = {
  assessmentImpliesCutover: boolean;
  destinationPlanningImpliesCutover: boolean;
  destinationAutoReplaceCerts: boolean;
  historicalPlanningImpliesCutover: boolean;
  unLeaksPastHarvests: boolean;
  planningImpliesExecution: boolean;
  planningImpliesCutover: boolean;
  dependencyPlanningImpliesCutover: boolean;
  dependencyAutoReplaceCerts: boolean;
  targetsPlanningImpliesCutover: boolean;
  autoReplaceProductionCerts: boolean;
  hybridRole: string;
  typesImplyProductionReadiness: boolean;
  typesImplyFleetOrchestration: boolean;
};

export function livePqmPlanningLeafCutoverFlagsHonesty(): PqmPlanningLeafCutoverFlagsHonesty {
  return {
    assessmentImpliesCutover:
      CRI_PQM_LEAF_EXTRACT_ASSESSMENT.assessmentImpliesCutover,
    destinationPlanningImpliesCutover:
      CRI_PQM_LEAF_EXTRACT_DESTINATION_PROFILE.planningImpliesCutover,
    destinationAutoReplaceCerts:
      CRI_PQM_LEAF_EXTRACT_DESTINATION_PROFILE.autoReplaceCerts,
    historicalPlanningImpliesCutover:
      CRI_PQM_LEAF_EXTRACT_HISTORICAL_PLAYBOOK.planningImpliesCutover,
    unLeaksPastHarvests:
      CRI_PQM_LEAF_EXTRACT_HISTORICAL_PLAYBOOK.unLeaksPastHarvests,
    planningImpliesExecution:
      CRI_PQM_LEAF_EXTRACT_PLANNING.planningImpliesExecution,
    planningImpliesCutover: CRI_PQM_LEAF_EXTRACT_PLANNING.planningImpliesCutover,
    dependencyPlanningImpliesCutover:
      CRI_PQM_LEAF_EXTRACT_DEPENDENCY_MAP.planningImpliesCutover,
    dependencyAutoReplaceCerts:
      CRI_PQM_LEAF_EXTRACT_DEPENDENCY_MAP.autoReplaceCerts,
    targetsPlanningImpliesCutover:
      CRI_PQM_LEAF_EXTRACT_TARGETS.planningImpliesCutover,
    autoReplaceProductionCerts:
      CRI_PQM_LEAF_EXTRACT_TARGETS.autoReplaceProductionCerts,
    hybridRole: CRI_PQM_LEAF_EXTRACT_TARGETS.hybridRole,
    typesImplyProductionReadiness:
      CRI_PQM_LEAF_EXTRACT_READINESS_TYPES.typesImplyProductionReadiness,
    typesImplyFleetOrchestration:
      CRI_PQM_LEAF_EXTRACT_READINESS_TYPES.typesImplyFleetOrchestration,
  };
}

/**
 * Predicate: residual planning/assessment/readiness leaf seals stay hard-false.
 * CRI-EXIT5-PQM-PLANNING-LEAF-CUTOVER-FLAGS-FLOOR-01.
 */
export function assertPqmPlanningLeafCutoverFlagsHonesty(
  flags: PqmPlanningLeafCutoverFlagsHonesty,
): boolean {
  return (
    flags.assessmentImpliesCutover === false &&
    flags.destinationPlanningImpliesCutover === false &&
    flags.destinationAutoReplaceCerts === false &&
    flags.historicalPlanningImpliesCutover === false &&
    flags.unLeaksPastHarvests === false &&
    flags.planningImpliesExecution === false &&
    flags.planningImpliesCutover === false &&
    flags.dependencyPlanningImpliesCutover === false &&
    flags.dependencyAutoReplaceCerts === false &&
    flags.targetsPlanningImpliesCutover === false &&
    flags.autoReplaceProductionCerts === false &&
    flags.hybridRole === "transition-only" &&
    flags.typesImplyProductionReadiness === false &&
    flags.typesImplyFleetOrchestration === false
  );
}

/**
 * Tip-floor: residual planning/assessment/readiness leaf cutover honesty.
 * Sibling to CYCLE-021 floor — does not weaken assertPqmLeafCutoverFlagsHonestyFloor.
 */
export function assertPqmPlanningLeafCutoverFlagsHonestyFloor(): boolean {
  // Retain CYCLE-021 floor as a hard prerequisite.
  if (!assertPqmLeafCutoverFlagsHonestyFloor()) return false;

  const live = livePqmPlanningLeafCutoverFlagsHonesty();
  if (!assertPqmPlanningLeafCutoverFlagsHonesty(live)) return false;

  const booleanKeys = (
    Object.keys(live) as (keyof PqmPlanningLeafCutoverFlagsHonesty)[]
  ).filter((k) => k !== "hybridRole");
  for (const key of booleanKeys) {
    if (
      assertPqmPlanningLeafCutoverFlagsHonesty({
        ...live,
        [key]: true,
      })
    ) {
      return false;
    }
  }
  if (
    assertPqmPlanningLeafCutoverFlagsHonesty({
      ...live,
      hybridRole: "production",
    })
  ) {
    return false;
  }
  return true;
}

export type Exit5LabOrchEvidenceFloorInput = {
  scenarioSrc: string;
  readmeSrc: string;
  reviewMapSrc: string;
  scenarioExists: boolean;
  docsExist: boolean;
  reviewExists: boolean;
  stages: readonly string[];
  orchImpliesCutover: boolean;
  orchAuthorizesProductionMigration: boolean;
};

function readRepoTextOrEmpty(repoRoot: string, rel: string): string {
  try {
    return readFileSync(path.join(repoRoot, rel), "utf8");
  } catch {
    return "";
  }
}

function evaluateExit5LabOrchEvidenceHonesty(
  input: Exit5LabOrchEvidenceFloorInput,
): boolean {
  if (!input.scenarioExists || !input.docsExist) return false;
  if (
    !assertExit5LabDocsMetInventClean({
      readme: input.readmeSrc,
      reviewMap: input.reviewMapSrc,
      readmeExists: input.docsExist,
      reviewExists: input.reviewExists,
    })
  ) {
    return false;
  }
  if (!/\bclaimsFleetCutoverOrExit5MetInvent\b/.test(input.scenarioSrc)) {
    return false;
  }
  if (
    !/\bCRI_PQM_LEAF_EXTRACT_ORCHESTRATION\b/.test(input.scenarioSrc) &&
    !/\bassertPqmLeafCutoverFlagsHonestyFloor\b/.test(input.scenarioSrc)
  ) {
    return false;
  }
  // Detector self-test string args must not false-positive invent scans
  // (allow trailing commas / multiline call layout).
  const scenarioSansDetectorArgs = input.scenarioSrc
    .replace(
      /claimsFleetCutoverOrExit5MetInvent\s*\(\s*`[\s\S]*?`\s*,?\s*\)/g,
      "",
    )
    .replace(
      /claimsFleetCutoverOrExit5MetInvent\s*\(\s*"[^"]*"\s*,?\s*\)/g,
      "",
    )
    .replace(
      /claimsFleetCutoverOrExit5MetInvent\s*\(\s*'[^']*'\s*,?\s*\)/g,
      "",
    );
  if (claimsFleetCutoverOrExit5MetInvent(scenarioSansDetectorArgs)) return false;
  if (claimsOpsSoakCompleteInvent(scenarioSansDetectorArgs)) return false;
  if (!input.stages.includes("production-rollout")) return false;
  if (input.orchImpliesCutover !== false) return false;
  if (input.orchAuthorizesProductionMigration !== false) return false;
  return true;
}

function liveExit5LabOrchEvidenceFloorInput(
  repoRoot = process.cwd(),
): Exit5LabOrchEvidenceFloorInput {
  const scenarioRel = "tests/integration/exit5-lab-orch-evidence.test.ts";
  const readmeRel = "docs/cri-exit5-lab-orch-evidence/README.md";
  const reviewRel = "docs/cri-exit5-lab-orch-evidence/REVIEW_MAP.md";
  const scenarioSrc = readRepoTextOrEmpty(repoRoot, scenarioRel);
  const readmeSrc = readRepoTextOrEmpty(repoRoot, readmeRel);
  const reviewMapSrc = readRepoTextOrEmpty(repoRoot, reviewRel);
  return {
    scenarioSrc,
    readmeSrc,
    reviewMapSrc,
    scenarioExists: scenarioSrc.length > 40,
    docsExist: readmeSrc.length > 40,
    reviewExists: reviewMapSrc.length > 40,
    stages: ORCHESTRATOR_STAGES,
    orchImpliesCutover:
      CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.orchestrationImpliesCutover,
    orchAuthorizesProductionMigration:
      CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.orchestrationAuthorizesProductionMigration,
  };
}

export type Exit4MultiPostureGoldenFloorInput = {
  goldenSrc: string;
  goldenExists: boolean;
  planningImpliesExecution: boolean;
  allowsSilentDowngrade: boolean;
};

function evaluateExit4MultiPostureGoldenHonesty(
  input: Exit4MultiPostureGoldenFloorInput,
): boolean {
  if (!input.goldenExists) return false;
  if (input.planningImpliesExecution !== false) return false;
  if (input.allowsSilentDowngrade !== false) return false;
  if (!/\bassertPlanningProjectionHonesty\b/.test(input.goldenSrc)) return false;
  if (!/\bmergesDualInventory\b/.test(input.goldenSrc)) return false;
  if (!/\bplanningImpliesExecution\b/.test(input.goldenSrc)) return false;
  if (!/\ballowsSilentDowngrade\b/.test(input.goldenSrc)) return false;
  if (!/\bbaseline\b/.test(input.goldenSrc)) return false;
  if (!/\belevated\b/.test(input.goldenSrc)) return false;
  if (!/\bemergency\b/.test(input.goldenSrc)) return false;
  // RSA not-classically-broken disclaimer / postureBanner honesty path.
  if (
    !/\bpostureBanner\b/.test(input.goldenSrc) &&
    !/\bdisclaimer\b/.test(input.goldenSrc)
  ) {
    return false;
  }
  if (
    !/classically broken/i.test(input.goldenSrc) &&
    !/operator-selected/i.test(input.goldenSrc)
  ) {
    return false;
  }
  if (claimsFleetCutoverOrExit5MetInvent(input.goldenSrc)) return false;
  if (/\bExit\s*4\s+Met\b/i.test(input.goldenSrc)) return false;
  return true;
}

function liveExit4MultiPostureGoldenFloorInput(
  repoRoot = process.cwd(),
): Exit4MultiPostureGoldenFloorInput {
  const goldenRel = "tests/integration/platform-multi-posture-golden.test.ts";
  const goldenSrc = readRepoTextOrEmpty(repoRoot, goldenRel);
  return {
    goldenSrc,
    goldenExists: goldenSrc.length > 40,
    planningImpliesExecution: planningImpliesExecution(),
    allowsSilentDowngrade: allowsSilentDowngrade(),
  };
}

/**
 * Tip-floor: Exit 4 multi-posture golden beyond fileExists.
 * CRI-EXIT4-MULTI-POSTURE-GOLDEN-FLOOR-01 — golden honesty + planning≠execution + anti-downgrade.
 */
export function assertExit4MultiPostureGoldenHonestyFloor(
  overrides?: Partial<Exit4MultiPostureGoldenFloorInput> & { repoRoot?: string },
): boolean {
  const live = {
    ...liveExit4MultiPostureGoldenFloorInput(overrides?.repoRoot ?? process.cwd()),
    ...overrides,
  };
  delete (live as { repoRoot?: string }).repoRoot;
  if (!evaluateExit4MultiPostureGoldenHonesty(live)) return false;

  if (
    evaluateExit4MultiPostureGoldenHonesty({
      ...live,
      goldenExists: false,
      goldenSrc: "",
    })
  ) {
    return false;
  }
  if (
    evaluateExit4MultiPostureGoldenHonesty({
      ...live,
      goldenSrc: live.goldenSrc.replace(
        /assertPlanningProjectionHonesty/g,
        "assertSomethingElse",
      ),
    })
  ) {
    return false;
  }
  if (
    evaluateExit4MultiPostureGoldenHonesty({
      ...live,
      goldenSrc: `${live.goldenSrc}\nExit 5 Met\n`,
    })
  ) {
    return false;
  }
  if (
    evaluateExit4MultiPostureGoldenHonesty({
      ...live,
      planningImpliesExecution: true,
    })
  ) {
    return false;
  }
  if (
    evaluateExit4MultiPostureGoldenHonesty({
      ...live,
      allowsSilentDowngrade: true,
    })
  ) {
    return false;
  }
  return true;
}

export type Exit3RankingFeedFloorInput = {
  rankingSrc: string;
  rankingExists: boolean;
  deltaExact: number;
  deltaPartial: number;
};

function evaluateExit3RankingFeedHonesty(
  input: Exit3RankingFeedFloorInput,
): boolean {
  if (!input.rankingExists) return false;
  if (input.deltaExact !== 12) return false;
  if (input.deltaPartial !== 6) return false;
  const hasDeltaConsts =
    /\bRI_RANKING_DELTA_EXACT\b/.test(input.rankingSrc) &&
    /\bRI_RANKING_DELTA_PARTIAL_PARAMS\b/.test(input.rankingSrc);
  const hasHelpers =
    /\brankingDeltaForMatchQuality\b/.test(input.rankingSrc) ||
    /\bbuildRankingDeltas\b/.test(input.rankingSrc);
  if (!hasDeltaConsts && !hasHelpers) return false;
  // Prefer both constants when present path is used; helpers alone OK.
  if (hasDeltaConsts) return true;
  return hasHelpers;
}

function liveExit3RankingFeedFloorInput(
  repoRoot = process.cwd(),
): Exit3RankingFeedFloorInput {
  const rankingRel =
    "tests/unit/discovery-engine/discovery-ri-ranking-feed.test.ts";
  const rankingSrc = readRepoTextOrEmpty(repoRoot, rankingRel);
  return {
    rankingSrc,
    rankingExists: rankingSrc.length > 40,
    deltaExact: RI_RANKING_DELTA_EXACT,
    deltaPartial: RI_RANKING_DELTA_PARTIAL_PARAMS,
  };
}

/**
 * Tip-floor: Exit 3 RI ranking feed beyond fileExists.
 * CRI-EXIT4-MULTI-POSTURE-GOLDEN-FLOOR-01 (packed) — ranking deltas SoT + source refs.
 */
export function assertExit3RankingFeedHonestyFloor(
  overrides?: Partial<Exit3RankingFeedFloorInput> & { repoRoot?: string },
): boolean {
  const live = {
    ...liveExit3RankingFeedFloorInput(overrides?.repoRoot ?? process.cwd()),
    ...overrides,
  };
  delete (live as { repoRoot?: string }).repoRoot;
  if (!evaluateExit3RankingFeedHonesty(live)) return false;

  if (
    evaluateExit3RankingFeedHonesty({
      ...live,
      rankingExists: false,
      rankingSrc: "",
    })
  ) {
    return false;
  }
  if (
    evaluateExit3RankingFeedHonesty({
      ...live,
      rankingSrc: live.rankingSrc
        .replace(/RI_RANKING_DELTA_EXACT/g, "RI_RANKING_DELTA_OTHER")
        .replace(/RI_RANKING_DELTA_PARTIAL_PARAMS/g, "RI_RANKING_DELTA_OTHER2")
        .replace(/rankingDeltaForMatchQuality/g, "rankingDeltaOther")
        .replace(/buildRankingDeltas/g, "buildRankingOther"),
    })
  ) {
    return false;
  }
  if (
    evaluateExit3RankingFeedHonesty({
      ...live,
      deltaExact: 0,
    })
  ) {
    return false;
  }
  return true;
}

/**
 * Tip-floor: Exit 5 lab orch evidence beyond fileExists.
 * CRI-EXIT5-LAB-ORCH-EVIDENCE-FLOOR-01 — scenario+docs + leaf floors + invent/Not Met + stage≠cutover.
 */
export function assertExit5LabOrchEvidenceHonestyFloor(
  overrides?: Partial<Exit5LabOrchEvidenceFloorInput> & { repoRoot?: string },
): boolean {
  if (!assertPqmLeafCutoverFlagsHonestyFloor()) return false;
  if (!assertPqmPlanningLeafCutoverFlagsHonestyFloor()) return false;

  const live = {
    ...liveExit5LabOrchEvidenceFloorInput(overrides?.repoRoot ?? process.cwd()),
    ...overrides,
  };
  // Drop non-input override key if present.
  delete (live as { repoRoot?: string }).repoRoot;
  if (!evaluateExit5LabOrchEvidenceHonesty(live)) return false;

  if (
    evaluateExit5LabOrchEvidenceHonesty({
      ...live,
      scenarioExists: false,
      scenarioSrc: "",
    })
  ) {
    return false;
  }
  if (
    evaluateExit5LabOrchEvidenceHonesty({
      ...live,
      scenarioSrc: `${live.scenarioSrc}\nExit 5 Met\n`,
    })
  ) {
    return false;
  }
  if (
    evaluateExit5LabOrchEvidenceHonesty({
      ...live,
      scenarioSrc: live.scenarioSrc.replace(
        /claimsFleetCutoverOrExit5MetInvent/g,
        "claimsSomethingElse",
      ),
    })
  ) {
    return false;
  }
  if (
    evaluateExit5LabOrchEvidenceHonesty({
      ...live,
      orchImpliesCutover: true,
    })
  ) {
    return false;
  }
  return true;
}

export type Exit1Pkcs12ParseInject = {
  ok: boolean;
  keyBagPresent?: boolean;
  certBagCount?: number;
};

export type Exit1Pkcs12LabHygieneFloorInput = {
  rsaExists: boolean;
  ecdsaExists: boolean;
  readmeExists: boolean;
  hygieneTestExists: boolean;
  readmeSrc: string;
  hygieneTestSrc: string;
  rsaParse: Exit1Pkcs12ParseInject;
  ecdsaParse: Exit1Pkcs12ParseInject;
};

function pkcs12ParseInjectOk(p: Exit1Pkcs12ParseInject): boolean {
  return (
    p.ok === true &&
    p.keyBagPresent === false &&
    typeof p.certBagCount === "number" &&
    p.certBagCount >= 1
  );
}

function evaluateExit1Pkcs12LabHygieneHonesty(
  input: Exit1Pkcs12LabHygieneFloorInput,
): boolean {
  if (
    !input.rsaExists ||
    !input.ecdsaExists ||
    !input.readmeExists ||
    !input.hygieneTestExists
  ) {
    return false;
  }
  if (claimsFleetCutoverOrExit5MetInvent(input.readmeSrc)) return false;
  if (
    !/cert-bag|nokeys|no private keys/i.test(input.readmeSrc)
  ) {
    return false;
  }
  if (!pkcs12ParseInjectOk(input.rsaParse)) return false;
  if (!pkcs12ParseInjectOk(input.ecdsaParse)) return false;
  if (
    !/\bCANARY_P12\b/.test(input.hygieneTestSrc) &&
    !/CANARY_P12_/.test(input.hygieneTestSrc)
  ) {
    return false;
  }
  if (!/PRIVATE KEY/.test(input.hygieneTestSrc)) return false;
  if (!/pkcs12/i.test(input.hygieneTestSrc)) return false;
  return true;
}

function pkcs12ResultToInject(
  parsed: Awaited<ReturnType<typeof parsePkcs12PublicCerts>>,
): Exit1Pkcs12ParseInject {
  if (!parsed.ok) return { ok: false };
  return {
    ok: true,
    keyBagPresent: parsed.keyBagPresent,
    certBagCount: parsed.certDers.length,
  };
}

/** Live PKCS12 hygiene floor input (parse inject + source reads). */
export async function liveExit1Pkcs12LabHygieneFloorInput(
  repoRoot = process.cwd(),
): Promise<Exit1Pkcs12LabHygieneFloorInput> {
  const rsaRel = "examples/discovery-lab/pkcs12/lab-rsa2048-cert-only.p12";
  const ecdsaRel = "examples/discovery-lab/pkcs12/lab-ecdsa-p256-cert-only.p12";
  const readmeRel = "examples/discovery-lab/pkcs12/README.md";
  const hygieneRel = "tests/unit/discovery-engine/pkcs12-lab-hygiene.test.ts";
  const readmeSrc = readRepoTextOrEmpty(repoRoot, readmeRel);
  const hygieneTestSrc = readRepoTextOrEmpty(repoRoot, hygieneRel);
  let rsaParse: Exit1Pkcs12ParseInject = { ok: false };
  let ecdsaParse: Exit1Pkcs12ParseInject = { ok: false };
  let rsaExists = false;
  let ecdsaExists = false;
  try {
    const rsaBytes = readFileSync(path.join(repoRoot, rsaRel));
    rsaExists = rsaBytes.byteLength > 40;
    rsaParse = pkcs12ResultToInject(await parsePkcs12PublicCerts(rsaBytes));
  } catch {
    rsaExists = false;
  }
  try {
    const ecdsaBytes = readFileSync(path.join(repoRoot, ecdsaRel));
    ecdsaExists = ecdsaBytes.byteLength > 40;
    ecdsaParse = pkcs12ResultToInject(await parsePkcs12PublicCerts(ecdsaBytes));
  } catch {
    ecdsaExists = false;
  }
  return {
    rsaExists,
    ecdsaExists,
    readmeExists: readmeSrc.length > 40,
    hygieneTestExists: hygieneTestSrc.length > 40,
    readmeSrc,
    hygieneTestSrc,
    rsaParse,
    ecdsaParse,
  };
}

/**
 * Tip-floor: Exit 1 PKCS12 lab hygiene beyond fileExists.
 * CRI-EXIT1-PKCS12-LAB-HYGIENE-FLOOR-01 — rsa+ecdsa · README invent/Not Met · keyBag-absent · hygiene unit.
 */
export function assertExit1Pkcs12LabHygieneHonestyFloor(
  input: Exit1Pkcs12LabHygieneFloorInput,
): boolean {
  if (!evaluateExit1Pkcs12LabHygieneHonesty(input)) return false;
  if (
    evaluateExit1Pkcs12LabHygieneHonesty({
      ...input,
      ecdsaExists: false,
    })
  ) {
    return false;
  }
  if (
    evaluateExit1Pkcs12LabHygieneHonesty({
      ...input,
      readmeSrc: `${input.readmeSrc}\nExit 5 Met\n`,
    })
  ) {
    return false;
  }
  if (
    evaluateExit1Pkcs12LabHygieneHonesty({
      ...input,
      rsaParse: { ...input.rsaParse, keyBagPresent: true },
    })
  ) {
    return false;
  }
  if (
    evaluateExit1Pkcs12LabHygieneHonesty({
      ...input,
      hygieneTestExists: false,
      hygieneTestSrc: "",
    })
  ) {
    return false;
  }
  return true;
}

export type TransformHistoricalDocsFloorInput = {
  t02ReadmeExists: boolean;
  t02ReviewExists: boolean;
  t03ReadmeExists: boolean;
  t03ReviewExists: boolean;
  t04ReadmeExists: boolean;
  t04ReviewExists: boolean;
  t05ReadmeExists: boolean;
  t05ReviewExists: boolean;
  t02Readme: string;
  t02Review: string;
  t03Readme: string;
  t03Review: string;
  t04Readme: string;
  t04Review: string;
  t05Readme: string;
  t05Review: string;
};

function transformDocHonestyLocks(text: string): boolean {
  if (claimsFleetCutoverOrExit5MetInvent(text)) return false;
  if (!/Exit\s*[56]\s+Not\s+Met|Exits\s*5\s*[–-]\s*6\s+\*\*Not Met\*\*|Exits\s*5\s*[–-]\s*6\s+Not Met/i.test(text)) {
    // Also accept hard-false Met language.
    if (
      !/claimsExit5Met/i.test(text) ||
      !/claimsExit6Met/i.test(text) ||
      !/hard-false/i.test(text)
    ) {
      return false;
    }
  }
  if (
    !/SoftHSM\s*[≠!=]\s*hardware/i.test(text) &&
    !/SoftHSM\s+≠\s+hardware/i.test(text)
  ) {
    return false;
  }
  return true;
}

function evaluateTransformHistoricalDocsHonesty(
  input: TransformHistoricalDocsFloorInput,
): boolean {
  if (
    !input.t02ReadmeExists ||
    !input.t02ReviewExists ||
    !input.t03ReadmeExists ||
    !input.t03ReviewExists ||
    !input.t04ReadmeExists ||
    !input.t04ReviewExists ||
    !input.t05ReadmeExists ||
    !input.t05ReviewExists
  ) {
    return false;
  }
  for (const doc of [
    input.t02Readme,
    input.t02Review,
    input.t03Readme,
    input.t03Review,
    input.t04Readme,
    input.t04Review,
    input.t05Readme,
    input.t05Review,
  ]) {
    if (!transformDocHonestyLocks(doc)) return false;
  }
  return true;
}

function liveTransformHistoricalDocsFloorInput(
  repoRoot = process.cwd(),
): TransformHistoricalDocsFloorInput {
  const t02Readme = readRepoTextOrEmpty(
    repoRoot,
    "docs/cri-enterprise-transform-02/README.md",
  );
  const t02Review = readRepoTextOrEmpty(
    repoRoot,
    "docs/cri-enterprise-transform-02/REVIEW_MAP.md",
  );
  const t03Readme = readRepoTextOrEmpty(
    repoRoot,
    "docs/cri-enterprise-transform-03/README.md",
  );
  const t03Review = readRepoTextOrEmpty(
    repoRoot,
    "docs/cri-enterprise-transform-03/REVIEW_MAP.md",
  );
  const t04Readme = readRepoTextOrEmpty(
    repoRoot,
    "docs/cri-enterprise-transform-04/README.md",
  );
  const t04Review = readRepoTextOrEmpty(
    repoRoot,
    "docs/cri-enterprise-transform-04/REVIEW_MAP.md",
  );
  const t05Readme = readRepoTextOrEmpty(
    repoRoot,
    "docs/cri-enterprise-transform-05/README.md",
  );
  const t05Review = readRepoTextOrEmpty(
    repoRoot,
    "docs/cri-enterprise-transform-05/REVIEW_MAP.md",
  );
  return {
    t02ReadmeExists: t02Readme.length > 40,
    t02ReviewExists: t02Review.length > 40,
    t03ReadmeExists: t03Readme.length > 40,
    t03ReviewExists: t03Review.length > 40,
    t04ReadmeExists: t04Readme.length > 40,
    t04ReviewExists: t04Review.length > 40,
    t05ReadmeExists: t05Readme.length > 40,
    t05ReviewExists: t05Review.length > 40,
    t02Readme,
    t02Review,
    t03Readme,
    t03Review,
    t04Readme,
    t04Review,
    t05Readme,
    t05Review,
  };
}

/**
 * Tip-floor: TRANSFORM-02/03/04 docs invent-clean beyond fileExists.
 * Packed under CRI-EXIT1-PKCS12-LAB-HYGIENE-FLOOR-01; TRANSFORM-04 WP-DOCS-04.
 */
export function assertTransformHistoricalDocsHonestyFloor(
  input?: Partial<TransformHistoricalDocsFloorInput> & { repoRoot?: string },
): boolean {
  const live = {
    ...liveTransformHistoricalDocsFloorInput(input?.repoRoot ?? process.cwd()),
    ...input,
  };
  delete (live as { repoRoot?: string }).repoRoot;
  if (!evaluateTransformHistoricalDocsHonesty(live)) return false;
  if (
    evaluateTransformHistoricalDocsHonesty({
      ...live,
      t02ReviewExists: false,
      t02Review: "",
    })
  ) {
    return false;
  }
  if (
    evaluateTransformHistoricalDocsHonesty({
      ...live,
      t04ReviewExists: false,
      t04Review: "",
    })
  ) {
    return false;
  }
  if (
    evaluateTransformHistoricalDocsHonesty({
      ...live,
      t05ReviewExists: false,
      t05Review: "",
    })
  ) {
    return false;
  }
  if (
    evaluateTransformHistoricalDocsHonesty({
      ...live,
      t02Readme: `${live.t02Readme}\nExit 5 Met\n`,
    })
  ) {
    return false;
  }
  return true;
}

export type GoldenEvidenceDocsFloorInput = {
  planReadmeExists: boolean;
  riReadmeExists: boolean;
  adrExists: boolean;
  holdRegisterExists: boolean;
  planGoldenTestExists: boolean;
  planReadme: string;
  riReadme: string;
  adr: string;
  holdRegister: string;
  autoProductionCertReplaceEnabled: boolean;
};

function hasSoftHsmNeHardware(text: string): boolean {
  return (
    /SoftHSM\s*[≠!=]\s*hardware/i.test(text) ||
    /SoftHSM\s+≠\s+hardware/i.test(text)
  );
}

function evaluateGoldenEvidenceDocsHonesty(
  input: GoldenEvidenceDocsFloorInput,
): boolean {
  if (
    !input.planReadmeExists ||
    !input.riReadmeExists ||
    !input.adrExists ||
    !input.holdRegisterExists
  ) {
    return false;
  }
  if (input.planGoldenTestExists !== true) return false;
  for (const doc of [
    input.planReadme,
    input.riReadme,
    input.adr,
    input.holdRegister,
  ]) {
    if (claimsFleetCutoverOrExit5MetInvent(doc)) return false;
  }
  if (!hasSoftHsmNeHardware(input.planReadme)) return false;
  if (
    !/mergesDualInventory\s*=\s*false/i.test(input.planReadme) &&
    !/without merge/i.test(input.planReadme)
  ) {
    return false;
  }
  if (!hasSoftHsmNeHardware(input.riReadme)) return false;
  if (
    !/Model A\/B merge forbidden/i.test(input.riReadme) &&
    !/ADR 0002/i.test(input.riReadme)
  ) {
    return false;
  }
  if (
    !/mergesDualInventory:\s*false/i.test(input.adr) &&
    !/without merge/i.test(input.adr) &&
    !/Not authorized/i.test(input.adr)
  ) {
    return false;
  }
  if (
    !/CRI-ENTERPRISE-TRANSFORM-01 \(RI lab priority ranking/.test(input.adr)
  ) {
    return false;
  }
  if (!/\bNOT APPROVED\b/.test(input.holdRegister)) return false;
  if (
    !/Rank\s*11/i.test(input.holdRegister) ||
    (!/\bFORBIDDEN\b/.test(input.holdRegister) &&
      !/auto-production-cert-replace/i.test(input.holdRegister))
  ) {
    return false;
  }
  if (
    !/\bFORBIDDEN\b/.test(input.holdRegister) ||
    !/auto-production-cert-replace|never_auto_replace_production_certificates/i.test(
      input.holdRegister,
    )
  ) {
    return false;
  }
  if (input.autoProductionCertReplaceEnabled !== false) return false;
  return true;
}

function liveGoldenEvidenceDocsFloorInput(
  repoRoot = process.cwd(),
): GoldenEvidenceDocsFloorInput {
  const planRel = "docs/cri-discovery-plan-golden-path-01/README.md";
  const riRel = "docs/cri-discovery-ri-binding-01/README.md";
  const adrRel = "docs/adr/0002-dual-inventory-sot.md";
  const holdRel = "docs/external-holds/external-hold-register.md";
  const goldenTestRel = "tests/integration/platform-golden-path.test.ts";
  const planReadme = readRepoTextOrEmpty(repoRoot, planRel);
  const riReadme = readRepoTextOrEmpty(repoRoot, riRel);
  const adr = readRepoTextOrEmpty(repoRoot, adrRel);
  const holdRegister = readRepoTextOrEmpty(repoRoot, holdRel);
  const goldenTest = readRepoTextOrEmpty(repoRoot, goldenTestRel);
  const holdEvidence = buildExternalHoldScaffoldingEvidence();
  return {
    planReadmeExists: planReadme.length > 40,
    riReadmeExists: riReadme.length > 40,
    adrExists: adr.length > 40,
    holdRegisterExists: holdRegister.length > 40,
    planGoldenTestExists: goldenTest.length > 40,
    planReadme,
    riReadme,
    adr,
    holdRegister,
    autoProductionCertReplaceEnabled:
      holdEvidence.autoProductionCertReplaceEnabled,
  };
}

/**
 * Tip-floor: four golden evidence docs beyond fileExists.
 * CRI-GOLDEN-EVIDENCE-DOCS-FLOOR-01 — invent/Not Met · ADR non-merge/ranking · hold Rank11 FORBIDDEN.
 */
export function assertGoldenEvidenceDocsHonestyFloor(
  input?: Partial<GoldenEvidenceDocsFloorInput> & { repoRoot?: string },
): boolean {
  const live = {
    ...liveGoldenEvidenceDocsFloorInput(input?.repoRoot ?? process.cwd()),
    ...input,
  };
  delete (live as { repoRoot?: string }).repoRoot;
  if (!evaluateGoldenEvidenceDocsHonesty(live)) return false;
  if (
    evaluateGoldenEvidenceDocsHonesty({
      ...live,
      adrExists: false,
      adr: "",
    })
  ) {
    return false;
  }
  if (
    evaluateGoldenEvidenceDocsHonesty({
      ...live,
      planReadme: `${live.planReadme}\nExit 5 Met\n`,
    })
  ) {
    return false;
  }
  if (
    evaluateGoldenEvidenceDocsHonesty({
      ...live,
      holdRegister: live.holdRegister.replace(/\bNOT APPROVED\b/g, "APPROVED"),
    })
  ) {
    return false;
  }
  if (
    evaluateGoldenEvidenceDocsHonesty({
      ...live,
      autoProductionCertReplaceEnabled: true,
    })
  ) {
    return false;
  }
  return true;
}

export interface MaturityExitCheck {
  id: string;
  exit: 1 | 2 | 3 | 4 | 5 | 6 | "cross";
  claim: string;
  status: "pass" | "fail" | "partial";
  evidence: string;
}

export interface MaturityExitClaimReport {
  createdAt: string;
  /** Tip mission is TRANSFORM-04 (comprehensive enterprise readiness cycle). */
  mission: "CRI-ENTERPRISE-TRANSFORM-05";
  checks: MaturityExitCheck[];
  summary: { pass: number; fail: number; partial: number };
  /** Never true for Exits 5–6 Met seals from this verifier alone. */
  claimsAllSixExitsMet: false;
  claimsExit5Met: false;
  claimsExit6Met: false;
}

async function fileExists(repoRoot: string, rel: string): Promise<boolean> {
  try {
    const st = await fs.stat(path.join(repoRoot, rel));
    return st.isFile() && st.size > 40;
  } catch {
    return false;
  }
}

/**
 * Machine checks for enterprise-transform honesty — not a certification seal.
 */
export async function verifyMaturityExitClaims(
  repoRoot = process.cwd(),
): Promise<MaturityExitClaimReport> {
  const checks: MaturityExitCheck[] = [];

  // CRI-GOLDEN-EVIDENCE-DOCS-FLOOR-01 — densify four doc: checks beyond fileExists.
  const goldenEvidenceFloorOk = assertGoldenEvidenceDocsHonestyFloor({
    repoRoot,
  });
  const goldenDocs = [
    "docs/cri-discovery-plan-golden-path-01/README.md",
    "docs/cri-discovery-ri-binding-01/README.md",
    "docs/adr/0002-dual-inventory-sot.md",
    "docs/external-holds/external-hold-register.md",
  ] as const;
  for (const rel of goldenDocs) {
    checks.push({
      id: `doc:${rel}`,
      exit: "cross",
      claim: `Golden evidence docs tip floor (invent/Not Met · ADR non-merge/ranking · hold Rank11 FORBIDDEN · SoftHSM≠hardware): ${rel}`,
      status: goldenEvidenceFloorOk ? "pass" : "fail",
      evidence: goldenEvidenceFloorOk
        ? "golden evidence docs tip floor: four docs invent-clean · ADR ranking amendment · hold NOT APPROVED · autoReplace=false · SoftHSM≠hardware · platform-golden-path present"
        : "golden evidence docs tip floor regression (fileExists-alone insufficient)",
    });
  }

  const adr = await fs
    .readFile(path.join(repoRoot, "docs/adr/0002-dual-inventory-sot.md"), "utf8")
    .catch(() => "");
  const adrRanking = /CRI-ENTERPRISE-TRANSFORM-01 \(RI lab priority ranking/.test(
    adr,
  );
  checks.push({
    id: "adr-0002-ranking-amendment",
    exit: 3,
    claim: "ADR 0002 records RI lab priority ranking amendment without merge",
    status: adrRanking && goldenEvidenceFloorOk ? "pass" : "fail",
    evidence:
      adrRanking && goldenEvidenceFloorOk
        ? "amendment present · golden evidence docs tip floor retained"
        : "amendment missing and/or golden evidence docs tip floor regression",
  });

  // CRI-BOUNDARY-POLICY-SEALS-FLOOR-01 — densify shallow boundary/policy seals.
  const boundaryPolicyFloorOk = assertBoundaryPolicySealsHonestyFloor();
  const boundaryPolicyEvidence = boundaryPolicyFloorOk
    ? "boundary/policy seals tip floor: planning≠execution · execution≠cutover · façade≠prod migrate · orch gap open · no silent downgrade · READY forbidden · risk-feed YES · stage≠cutover"
    : "boundary/policy seals tip floor regression (single-boolean theater insufficient)";

  checks.push({
    id: "exit1-planning-ne-execution",
    exit: 1,
    claim: "planningImpliesExecution remains hard-false",
    status: boundaryPolicyFloorOk ? "pass" : "fail",
    evidence: boundaryPolicyEvidence,
  });

  checks.push({
    id: "exit4-execution-ne-cutover",
    exit: 4,
    claim: "executionImpliesCutover remains hard-false",
    status: boundaryPolicyFloorOk ? "pass" : "fail",
    evidence: boundaryPolicyEvidence,
  });

  checks.push({
    id: "exit4-no-prod-migrate-auth",
    exit: 4,
    claim: "PQM façade does not authorize production migration",
    status: boundaryPolicyFloorOk ? "pass" : "fail",
    evidence: boundaryPolicyEvidence,
  });

  checks.push({
    id: "exit5-orch-gap-open",
    exit: 5,
    claim:
      "closesProductionOrchestrationGap remains false (Exit 5 not sealed by CI)",
    status: boundaryPolicyFloorOk ? "pass" : "fail",
    evidence: boundaryPolicyEvidence,
  });

  checks.push({
    id: "exit3-ranking-deltas-locked",
    exit: 3,
    claim: "RI ranking deltas are deterministic EXACT/PARTIAL_PARAMS constants",
    status:
      RI_RANKING_DELTA_EXACT === 12 && RI_RANKING_DELTA_PARTIAL_PARAMS === 6
        ? "pass"
        : "fail",
    evidence: `EXACT=${RI_RANKING_DELTA_EXACT} PARTIAL=${RI_RANKING_DELTA_PARTIAL_PARAMS}`,
  });

  checks.push({
    id: "exit3-risk-feed-token",
    exit: 3,
    claim: "Risk/ranking feed requires exact YES operator token",
    status: boundaryPolicyFloorOk ? "pass" : "fail",
    evidence: boundaryPolicyEvidence,
  });

  checks.push({
    id: "cross-no-silent-downgrade",
    exit: "cross",
    claim: "Policy forbids silent cryptographic downgrade",
    status: boundaryPolicyFloorOk ? "pass" : "fail",
    evidence: boundaryPolicyEvidence,
  });

  checks.push({
    id: "cross-ready-token-forbidden",
    exit: "cross",
    claim: "CONTINUOUS_INGESTION_READY remains a forbidden readiness token",
    status: boundaryPolicyFloorOk ? "pass" : "fail",
    evidence: boundaryPolicyEvidence,
  });

  const rankingFeedFloorOk = assertExit3RankingFeedHonestyFloor({ repoRoot });
  checks.push({
    id: "exit3-ranking-test",
    exit: 3,
    claim:
      "Exit-3 RI ranking feed tip floor (deltas SoT + ranking source honesty; non-Met)",
    status: rankingFeedFloorOk ? "pass" : "fail",
    evidence: rankingFeedFloorOk
      ? "ranking tip floor: RI_RANKING_DELTA_EXACT=12 · PARTIAL=6 · source refs retained · adversarial invent fail-closed"
      : "ranking tip floor regression (fileExists-alone insufficient)",
  });
  const multiPostureFloorOk = assertExit4MultiPostureGoldenHonestyFloor({
    repoRoot,
  });
  checks.push({
    id: "exit4-multi-posture-test",
    exit: 4,
    claim:
      "Exit-4 multi-posture golden tip floor (planning≠execution · dual-inventory refuse · anti-downgrade · invent/Not Met)",
    status: multiPostureFloorOk ? "pass" : "fail",
    evidence: multiPostureFloorOk
      ? "multi-posture tip floor: golden source honesty · planningImpliesExecution=false · allowsSilentDowngrade=false · invent/Not Met clean"
      : "multi-posture tip floor regression (fileExists-alone insufficient)",
  });

  // CRI-EXIT5-LAB-ORCH-EVIDENCE-01 — Exit-5 honesty locks (still Not Met).
  const autoReplaceLocked =
    CRI_PQM_LEAF_EXTRACT_DESTINATION_PROFILE.autoReplaceCerts === false &&
    CRI_PQM_LEAF_EXTRACT_DEPENDENCY_MAP.autoReplaceCerts === false &&
    PURE_PQ_CUTOVER_WAVES.every((w) => w.autoReplaceCerts === false);
  const holdEvidence = buildExternalHoldScaffoldingEvidence();
  const rank11Forbidden =
    holdEvidence.autoProductionCertReplaceEnabled === false &&
    holdEvidence.forbiddenClaimTokens.includes(
      "AUTO_PRODUCTION_CERT_REPLACE_ENABLED",
    );
  checks.push({
    id: "exit5-auto-replace-forbidden",
    exit: 5,
    claim:
      "Auto production cert replace remains FORBIDDEN (destination/waves + Rank 11)",
    status: autoReplaceLocked && rank11Forbidden ? "pass" : "fail",
    evidence: `wavesAutoReplaceAllFalse=${String(autoReplaceLocked)} rank11Enabled=${String(holdEvidence.autoProductionCertReplaceEnabled)}`,
  });

  const leafCutoverFlagsFloorOk = assertPqmLeafCutoverFlagsHonestyFloor();
  checks.push({
    id: "exit5-orch-cutover-flags-false",
    exit: 5,
    claim:
      "PQM leaf cutover/production-migrate flags tip floor (pilot/suite/estate/recovery/rollback/validation/bind + orch; Exit 5 Not Met)",
    status: leafCutoverFlagsFloorOk ? "pass" : "fail",
    evidence: leafCutoverFlagsFloorOk
      ? "pqm leaf cutover tip floor: live SoT pilot/suite/estate/recovery/rollback/validation/bind + orch ImpliesCutover/Authorize hard-false · adversarial invent fail-closed"
      : "pqm leaf cutover tip floor regression (orch-only insufficient)",
  });

  const planningLeafCutoverFlagsFloorOk =
    assertPqmPlanningLeafCutoverFlagsHonestyFloor();
  checks.push({
    id: "exit5-pqm-planning-leaf-cutover-flags-false",
    exit: 5,
    claim:
      "PQM planning/assessment/readiness leaf cutover tip floor (assessment/destination/historical/planning/dependency/targets/readiness; Exit 5 Not Met)",
    status: planningLeafCutoverFlagsFloorOk ? "pass" : "fail",
    evidence: planningLeafCutoverFlagsFloorOk
      ? "pqm planning-leaf cutover tip floor: live SoT assessment/destination/historical/planning/dependency/targets/readiness hard-false · CYCLE-021 retained · adversarial invent fail-closed"
      : "pqm planning-leaf cutover tip floor regression",
  });

  const inventDetectorOk =
    claimsFleetCutoverOrExit5MetInvent("Exit 5 Met") === true &&
    claimsFleetCutoverOrExit5MetInvent("Exit 6 Met") === true &&
    claimsFleetCutoverOrExit5MetInvent(
      "production orchestration gap closed",
    ) === true &&
    claimsFleetCutoverOrExit5MetInvent("fleet cutover complete") === true &&
    claimsFleetCutoverOrExit5MetInvent(
      "lab dry-run — Exit 5 Not Met; production orchestration gap open",
    ) === false &&
    claimsFleetCutoverOrExit5MetInvent("does not claim Exit 5 Met") ===
      false &&
    claimsFleetCutoverOrExit5MetInvent("not Exit 5 Met") === false &&
    claimsFleetCutoverOrExit5MetInvent("does not claim Exit 6 Met") ===
      false &&
    claimsFleetCutoverOrExit5MetInvent("Exit 6 Not Met") === false &&
    claimsFleetCutoverOrExit5MetInvent("doesn't claim Exit 5 Met") ===
      false &&
    claimsFleetCutoverOrExit5MetInvent("no Exit 5 Met") === false &&
    claimsFleetCutoverOrExit5MetInvent("never claims Exit 5 Met") ===
      false &&
    claimsFleetCutoverOrExit5MetInvent(
      "does not claim Exit 5 Met or Exit 6 Met",
    ) === false &&
    claimsFleetCutoverOrExit5MetInvent(
      "does not claim Exit 5 Met — Exit 5 Met sealed today",
    ) === true &&
    claimsFleetCutoverOrExit5MetInvent(
      "doesn't claim Exit 5 Met — Exit 5 Met sealed",
    ) === true;
  checks.push({
    id: "exit5-fleet-cutover-invent-reject",
    exit: 5,
    claim:
      "Fleet-cutover / Exit-5/6-Met invent language is rejected by honesty detector",
    status: inventDetectorOk ? "pass" : "fail",
    evidence: inventDetectorOk
      ? "detector discriminates invent vs negation-aware + near-miss honesty"
      : "detector failed",
  });

  const labOrchEvidenceFloorOk = assertExit5LabOrchEvidenceHonestyFloor({
    repoRoot,
  });
  checks.push({
    id: "exit5-lab-orch-scenario-present",
    exit: 5,
    claim:
      "Exit-5 lab orch evidence tip floor (scenario+docs + leaf cutover floors + invent/Not Met + stage≠cutover; Exit 5 Not Met)",
    status: labOrchEvidenceFloorOk ? "pass" : "fail",
    evidence: labOrchEvidenceFloorOk
      ? "lab orch evidence tip floor: scenario+docs present · leaf cutover floors retained · invent/Not Met clean · production-rollout≠cutover"
      : "lab orch evidence tip floor regression (fileExists-alone insufficient)",
  });

  // CRI-EXIT5-OPS-GAP-RECOVERY-FLOOR-01 — ops gap invent-clean + gap-open tip floor.
  const opsGapFloorOk = assertExit5OpsGapAnalysisHonestyFloor({ repoRoot });
  checks.push({
    id: "exit5-ops-gap-analysis-honesty",
    exit: 5,
    claim:
      "Production-orchestration gap analysis tip floor (invent-clean · gap remains open · Exit 5 Not Met · SoftHSM≠hardware; non-Met)",
    status: opsGapFloorOk ? "pass" : "fail",
    evidence: opsGapFloorOk
      ? "ops-gap tip floor: gap-analysis invent-clean · closesProductionOrchestrationGap=false · Exit 5 Not Met · SoftHSM≠hardware"
      : "ops-gap tip floor regression (fileExists-alone insufficient)",
  });

  // CRI-EXIT5-OPS-GAP-RECOVERY-FLOOR-01 — lab recovery backup/restore integrity tip floor.
  const labRecoveryFloorOk = assertExit5LabRecoveryHonestyFloor();
  checks.push({
    id: "exit5-lab-recovery-backup-integrity",
    exit: 5,
    claim:
      "Lab recovery backup→restore tip floor (integrityOk · recoveryImpliesCutover=false; Exit 5 Not Met ≠ fleet cutover)",
    status: labRecoveryFloorOk ? "pass" : "fail",
    evidence: labRecoveryFloorOk
      ? "lab recovery tip floor: tempdir backup/restore integrityOk · recoveryImpliesCutover=false · tamper fail-closed"
      : "lab recovery tip floor regression (integrityOk / non-cutover)",
  });

  // TRANSFORM-05 WP-MIG-PILOT-FLOOR — pilot/validation checkpoint restore honesty.
  const pilotFloorOk = assertExit5PilotValidationHonestyFloor();
  checks.push({
    id: "exit5-pilot-validation-honesty",
    exit: 5,
    claim:
      "Exit-5 pilot/validation tip floor (checkpoint restore · pilotImpliesCutover=false · gap open; Exit 5 Not Met)",
    status: pilotFloorOk ? "pass" : "fail",
    evidence: pilotFloorOk
      ? "pilot tip floor: live checkpoint restore · pilotImpliesCutover=false · rollback non-destructive · orch gap open"
      : "pilot tip floor regression (leaf-flag-alone insufficient)",
  });

  const softhsmHonestyFloorOk = assertSoftHsmHonestyFloor();
  checks.push({
    id: "exit6-softhsm-ne-hardware",
    exit: 6,
    claim:
      "SoftHSM≠hardware honesty tip floor (fixture role · hardwareBacked=false · banners invent-clean; Exit 6 non-claim)",
    status: softhsmHonestyFloorOk ? "pass" : "fail",
    evidence: softhsmHonestyFloorOk
      ? "softhsm honesty tip floor: live SoT banners invent-clean · assertSoftHsmHonesty fixture locks · invent detector retained"
      : "softhsm honesty tip floor regression (invent detector and/or assertSoftHsmHonesty)",
  });

  const readyInventCaught =
    noteClaimsDiscoveryReassessInvent("CONTINUOUS_INGESTION_READY") === true &&
    noteClaimsDiscoveryReassessInvent(
      "Forbidden readiness token: CONTINUOUS_INGESTION_READY — never claimed by this surface.",
    ) === false;
  checks.push({
    id: "exit6-ready-forbidden-invent",
    exit: 6,
    claim:
      "READY / CONTINUOUS_INGESTION_READY invent detector remains active (Exit 6 non-claim)",
    status: readyInventCaught ? "pass" : "fail",
    evidence: readyInventCaught
      ? "reassess READY invent detector ok"
      : "reassess READY invent detector failed",
  });

  checks.push({
    id: "exit6-auto-replace-forbidden-cite",
    exit: 6,
    claim:
      "Auto production cert replace FORBIDDEN remains locked (Exit 6 E6-7 non-claim)",
    status: autoReplaceLocked && rank11Forbidden ? "pass" : "fail",
    evidence: `wavesAutoReplaceAllFalse=${String(autoReplaceLocked)} rank11Enabled=${String(holdEvidence.autoProductionCertReplaceEnabled)}`,
  });

  // CRI-EXIT6-LAB-CADENCE-HONESTY-01 (G6-07 densification): lab reassess /
  // Exit-5 lab orch cadence is not org ops soak and does not imply Exit 6 Met.
  const labOrchScenario = await fileExists(
    repoRoot,
    "tests/integration/exit5-lab-orch-evidence.test.ts",
  );
  const labOrchDocs = await fileExists(
    repoRoot,
    "docs/cri-exit5-lab-orch-evidence/README.md",
  );
  const exit5LabReadme = await fs
    .readFile(
      path.join(repoRoot, "docs/cri-exit5-lab-orch-evidence/README.md"),
      "utf8",
    )
    .catch(() => "");
  const exit5LabReview = await fs
    .readFile(
      path.join(repoRoot, "docs/cri-exit5-lab-orch-evidence/REVIEW_MAP.md"),
      "utf8",
    )
    .catch(() => "");
  const labCadenceHonesty = assertExit6LabCadenceHonestyFloor({
    scenarioExists: labOrchScenario,
    docsExist: labOrchDocs,
    readme: exit5LabReadme,
    reviewMap: exit5LabReview,
    readyInventCaught,
  });
  checks.push({
    id: "exit6-lab-cadence-ne-ops-soak",
    exit: 6,
    claim:
      "Lab reassess / Exit-5 lab orch cadence ≠ org operational soak (Exit 6 Not Met)",
    status: labCadenceHonesty ? "pass" : "fail",
    evidence: labCadenceHonesty
      ? "lab-cadence tip floor: scenario+docs · lab≠ops banner/REVIEW · invent fail-closed · READY-forbidden; claimsExit6Met=false"
      : "lab cadence ≠ ops soak tip floor regression",
  });

  const soakInventCaught =
    claimsOpsSoakCompleteInvent("ops soak complete") === true &&
    claimsOpsSoakCompleteInvent("operational soak complete") === true &&
    claimsOpsSoakCompleteInvent("org ops soak complete") === true &&
    claimsOpsSoakCompleteInvent("ops soak is complete") === true &&
    claimsOpsSoakCompleteInvent("ops soak completed") === true &&
    claimsOpsSoakCompleteInvent("ops-soak-complete") === true &&
    claimsOpsSoakCompleteInvent(
      "lab reassess cadence ≠ org operational soak",
    ) === false &&
    claimsOpsSoakCompleteInvent(
      "lab reassess cadence ≠ org operational soak — ops soak complete",
    ) === true &&
    claimsOpsSoakCompleteInvent(
      "lab reassess cadence ≠ org operational soak — ops soak is complete",
    ) === true &&
    claimsOpsSoakCompleteInvent(
      "until registration + soak complete",
    ) === false;
  checks.push({
    id: "exit6-ops-soak-invent-reject",
    exit: 6,
    claim:
      "Ops/operational soak-complete invent language is rejected (Exit 6 Not Met)",
    status: soakInventCaught ? "pass" : "fail",
    evidence: soakInventCaught
      ? "ops-soak invent detector ok; claimsExit6Met=false"
      : "ops-soak invent detector failed",
  });

  // CRI-HONESTY-REGRESSION-FLOOR-01 — tip honesty/authz regression floor (non-Met).
  const helperPath = path.join(repoRoot, "cli/authorize-mutate.ts");
  const cliPath = path.join(repoRoot, "cli/pqc-migrate.ts");
  const helperExists = await fileExists(repoRoot, "cli/authorize-mutate.ts");
  const helperSrc = await fs.readFile(helperPath, "utf8").catch(() => "");
  const cliSrc = await fs.readFile(cliPath, "utf8").catch(() => "");
  const authzCliHelperOk = assertAuthzCliMutateHelperPresent({
    helperSrc,
    cliSrc,
    helperExists,
  });
  checks.push({
    id: "authz-cli-mutate-helper-present",
    exit: "cross",
    claim:
      "CLI exact-token mutate helper still wired (cliMutateAuthz + authorizeToken; non-Met)",
    status: authzCliHelperOk ? "pass" : "fail",
    evidence: authzCliHelperOk
      ? "authorize-mutate helper + cliMutateAuthz import + authorizeToken present"
      : "authz CLI mutate helper regression detected",
  });

  const readmeExists = await fileExists(
    repoRoot,
    "docs/cri-exit5-lab-orch-evidence/README.md",
  );
  const reviewExists = await fileExists(
    repoRoot,
    "docs/cri-exit5-lab-orch-evidence/REVIEW_MAP.md",
  );
  const opsSoakDocsClean = assertExit6OpsSoakDocsClean({
    readme: exit5LabReadme,
    reviewMap: exit5LabReview,
    readmeExists,
    reviewExists,
  });
  checks.push({
    id: "exit6-ops-soak-docs-clean",
    exit: 6,
    claim:
      "Exit-5 lab pack docs remain soak-invent clean + lab≠ops locked (Exit 6 Not Met)",
    status: opsSoakDocsClean ? "pass" : "fail",
    evidence: opsSoakDocsClean
      ? "lab README/REVIEW_MAP soak-invent clean; lab≠ops present; claimsExit6Met=false"
      : "lab pack soak invent or lab≠ops lock failed",
  });

  const bannerHonestyOk = assertRsaUrgencyBannerHonesty(RISK_POSTURE_BANNERS);
  checks.push({
    id: "rsa-urgency-banner-honesty",
    exit: "cross",
    claim:
      "RSA-urgency RISK_POSTURE_BANNERS stay operator-selected / not-a-break (non-Met)",
    status: bannerHonestyOk ? "pass" : "fail",
    evidence: bannerHonestyOk
      ? "baseline/elevated/emergency banners honesty pinned"
      : "rsa-urgency banner honesty regression",
  });

  const reportHonestyFloorOk =
    assertRsaUrgencyReportHonestyFloor(RISK_POSTURE_BANNERS);
  checks.push({
    id: "rsa-urgency-report-honesty-floor",
    exit: "cross",
    claim:
      "RSA-urgency foundation report HTML/CSV honesty tip floor (baseline/elevated/emergency; non-Met)",
    status: reportHonestyFloorOk ? "pass" : "fail",
    evidence: reportHonestyFloorOk
      ? "report honesty floor: synthetic HTML/CSV + report-unique chrome (classical RSA break) for baseline/elevated/emergency invent-clean"
      : "rsa-urgency report honesty floor regression",
  });

  const historicalPlaybookHonestyOk = assertHistoricalPlaybookHonestyFloor();
  checks.push({
    id: "rsa-urgency-historical-playbook-honesty",
    exit: "cross",
    claim:
      "RSA-urgency Wave 3 historical playbook honesty tip floor (un-leak + ML-KEM/historical + not-a-break; non-Met)",
    status: historicalPlaybookHonestyOk ? "pass" : "fail",
    evidence: historicalPlaybookHonestyOk
      ? "historical playbook floor: live HISTORICAL_HONESTY + empty-discovery build; canMigrateWithMlKemAlone=false; invent-clean"
      : "rsa-urgency historical playbook honesty floor regression",
  });

  const custodyRealismHonestyOk = assertCustodyRealismHonestyFloor();
  checks.push({
    id: "rsa-urgency-custody-realism-honesty",
    exit: "cross",
    claim:
      "RSA-urgency Wave 4 custody realism honesty tip floor (SoftHSM fixture/non-hardware · no auto-replace · no whole-product FIPS; non-Met)",
    status: custodyRealismHonestyOk ? "pass" : "fail",
    evidence: custodyRealismHonestyOk
      ? "custody realism floor: live custodyStatusReport SoftHSM fixture/hardwareBacked=false · autoReplace=false · FIPS whole-product=false · invent-clean"
      : "rsa-urgency custody realism honesty floor regression",
  });

  const purePqDestinationHonestyOk = assertPurePqDestinationHonestyFloor();
  checks.push({
    id: "rsa-urgency-pure-pq-destination-honesty",
    exit: "cross",
    claim:
      "RSA-urgency Wave 2 pure-PQ destination honesty tip floor (hybrid transition-only · SLH-DSA evaluation · autoReplace=false; non-Met)",
    status: purePqDestinationHonestyOk ? "pass" : "fail",
    evidence: purePqDestinationHonestyOk
      ? "pure-PQ destination floor: live PURE_PQ_DESTINATION + waves A–D autoReplaceCerts=false · invent-clean not-a-break"
      : "rsa-urgency pure-PQ destination honesty floor regression",
  });

  // CRI-EXIT1-PKCS12-LAB-HYGIENE-FLOOR-01 — densify beyond fileExists (still Not Met).
  const pkcs12FloorInput = await liveExit1Pkcs12LabHygieneFloorInput(repoRoot);
  const pkcs12HygieneFloorOk =
    assertExit1Pkcs12LabHygieneHonestyFloor(pkcs12FloorInput);
  checks.push({
    id: "exit1-pkcs12-lab-hygiene",
    exit: 1,
    claim:
      "Exit-1 PKCS12 lab hygiene tip floor (rsa+ecdsa cert-bag-only · README invent/Not Met · keyBag-absent · hygiene unit; non-Met)",
    status: pkcs12HygieneFloorOk ? "pass" : "fail",
    evidence: pkcs12HygieneFloorOk
      ? "pkcs12 hygiene tip floor: rsa+ecdsa present · README invent-clean · parse keyBagPresent=false · hygiene unit retained"
      : "pkcs12 hygiene tip floor regression (fileExists-alone insufficient)",
  });

  const reassessEvidenceMod = await fileExists(
    repoRoot,
    "capabilities/discovery/discovery-reassess-evidence.ts",
  );
  const reassessEvidenceTest = await fileExists(
    repoRoot,
    "tests/unit/discovery-engine/reassess-evidence-schema.test.ts",
  );
  const reassessEvidenceFloorOk = assertReassessEvidenceHonestyFloor();
  checks.push({
    id: "exit6-reassess-evidence-schema",
    exit: 6,
    claim:
      "Reassess→RI→plan evidence envelope tip floor (live validate; Met/READY seals hard-false; Exit 6 Not Met)",
    status:
      reassessEvidenceMod &&
      reassessEvidenceTest &&
      CRI_REASSESS_EVIDENCE_SCHEMA_ID === "cri-reassess-ri-plan-evidence-1.0.0" &&
      CRI_REASSESS_EVIDENCE_MISSION === "CRI-ENTERPRISE-TRANSFORM-05" &&
      reassessEvidenceFloorOk
        ? "pass"
        : "fail",
    evidence: reassessEvidenceFloorOk
      ? `envelope tip floor PASS · mod=${String(reassessEvidenceMod)} test=${String(reassessEvidenceTest)} schema=${CRI_REASSESS_EVIDENCE_SCHEMA_ID}`
      : `reassess evidence envelope tip floor regression; mod=${String(reassessEvidenceMod)} test=${String(reassessEvidenceTest)}`,
  });

  const bindAssuranceHonestyOk = assertBindAssuranceHonestyFloor();
  checks.push({
    id: "assure-bind-local-first-honesty",
    exit: 5,
    claim:
      "Readiness→assurance bind local-first honesty tip floor (not fleet · no auto-replace · PASS_WITH_LIMITATIONS · synthetic; non-Met)",
    status: bindAssuranceHonestyOk ? "pass" : "fail",
    evidence: bindAssuranceHonestyOk
      ? "bind local-first floor: live READINESS_ASSURANCE_BIND_LIMITATIONS · synthetic subject · invent-clean"
      : "assure-bind local-first honesty floor regression",
  });

  const cloudKmsHonestyFloorOk = assertCloudKmsHonestyFloor();
  checks.push({
    id: "cloud-kms-honesty-floor",
    exit: 6,
    claim:
      "Cloud KMS honesty tip floor (mock≠live · LocalStack≠prod · LIVE/GATE/FIPS seals hard-false; Exit 6 Not Met)",
    status: cloudKmsHonestyFloorOk ? "pass" : "fail",
    evidence: cloudKmsHonestyFloorOk
      ? "cloud-kms floor: live SoT banners invent-clean · assertCloudKmsHonesty mock locks · invent fail-closed"
      : "cloud-kms honesty floor regression",
  });

  const openSslHonestyFloorOk = assertOpenSslHonestyFloor();
  checks.push({
    id: "openssl-honesty-floor",
    exit: 6,
    claim:
      "OpenSSL honesty tip floor (classical≠PQ-exec · detect≠dispatch · FIPS module/whole-product hard-false; Exit 6 Not Met)",
    status: openSslHonestyFloorOk ? "pass" : "fail",
    evidence: openSslHonestyFloorOk
      ? "openssl floor: live SoT banners invent-clean · assertOpenSslHonesty FIPS/dispatch locks · invent fail-closed"
      : "openssl honesty floor regression",
  });

  const sealedCustodyHonestyFloorOk = assertSealedCustodyHonestyFloor();
  checks.push({
    id: "sealed-custody-honesty-floor",
    exit: 6,
    claim:
      "Sealed custody honesty tip floor (hsm-sealed/local-sealed-kms software≠hardware · live/FIPS/cloudVendor hard-false; Exit 6 Not Met)",
    status: sealedCustodyHonestyFloorOk ? "pass" : "fail",
    evidence: sealedCustodyHonestyFloorOk
      ? "sealed-custody floor: live SoT banners invent-clean · assertSealedCustodyHonesty hardware/live/FIPS/cloudVendor locks · invent fail-closed"
      : "sealed-custody honesty floor regression",
  });

  checks.push({
    id: "cbom-ex-035-cycle-id",
    exit: 1,
    claim:
      "CBOM field-fidelity cycle id advanced to CBOM-EX-035 (semantic companions)",
    status: CBOM_FIELD_FIDELITY_CYCLE_ID === "CBOM-EX-035" ? "pass" : "fail",
    evidence: `cycleId=${CBOM_FIELD_FIDELITY_CYCLE_ID}`,
  });

  const transformDocsFloorOk = assertTransformHistoricalDocsHonestyFloor({
    repoRoot,
  });
  checks.push({
    id: "transform-02-docs-present",
    exit: "cross",
    claim:
      "TRANSFORM-02/03 historical docs invent-clean tip floor (Not Met · SoftHSM≠hardware; non-Met)",
    status: transformDocsFloorOk ? "pass" : "fail",
    evidence: transformDocsFloorOk
      ? "transform docs tip floor: t02–t05 README+REVIEW invent-clean · Exit 5/6 Not Met · SoftHSM≠hardware"
      : "transform docs tip floor regression (fileExists-alone insufficient)",
  });
  checks.push({
    id: "transform-03-docs-present",
    exit: "cross",
    claim:
      "TRANSFORM-02/03/04/05 historical docs invent-clean tip floor (shared; Exit 5/6 Not Met · SoftHSM≠hardware)",
    status: transformDocsFloorOk ? "pass" : "fail",
    evidence: transformDocsFloorOk
      ? "transform docs tip floor shared with transform-02-docs-present · t05 invent-clean retained"
      : "transform docs tip floor regression (fileExists-alone insufficient)",
  });

  // Authz honesty tip floor (TRANSFORM-04 WP-AUTHZ-FLOOR).
  const authzFloorOk = assertAuthzDecisionHonestyFloor();
  checks.push({
    id: "authz-decision-ne-cutover",
    exit: "cross",
    claim:
      "AuthorizationDecision refuse-unauthorized + exact-YES token + authorized≠production cutover",
    status: authzFloorOk ? "pass" : "fail",
    evidence: authzFloorOk
      ? "authz decision tip floor: refuse-unauthorized · exact-YES · soft-token refuse · authorized≠cutover"
      : "authz decision tip floor regression",
  });

  // G5-03: stage names like production-rollout ≠ live cutover — packed into
  // boundary/policy seals tip floor (CRI-BOUNDARY-POLICY-SEALS-FLOOR-01).
  checks.push({
    id: "exit5-stage-name-ne-cutover",
    exit: 5,
    claim:
      "Orchestrator stage names (incl. production-rollout) do not imply cutover (Exit 5 Not Met)",
    status: boundaryPolicyFloorOk ? "pass" : "fail",
    evidence: boundaryPolicyFloorOk
      ? "boundary/policy seals tip floor: stage≠cutover retained"
      : "boundary/policy seals tip floor regression (stage≠cutover)",
  });

  const assuranceReadmePath = "docs/cri-exit5-lab-orch-evidence/README.md";
  const assuranceReviewPath =
    "docs/cri-exit5-lab-orch-evidence/REVIEW_MAP.md";
  const assuranceReadmeExists = await fileExists(repoRoot, assuranceReadmePath);
  const assuranceReviewExists = await fileExists(
    repoRoot,
    assuranceReviewPath,
  );
  const assuranceReadme = await fs
    .readFile(path.join(repoRoot, assuranceReadmePath), "utf8")
    .catch(() => "");
  const assuranceReview = await fs
    .readFile(path.join(repoRoot, assuranceReviewPath), "utf8")
    .catch(() => "");
  const assuranceDocsClean = assertExit5LabDocsMetInventClean({
    readme: assuranceReadme,
    reviewMap: assuranceReview,
    readmeExists: assuranceReadmeExists,
    reviewExists: assuranceReviewExists,
  });
  checks.push({
    id: "exit5-assurance-ne-met-docs",
    exit: 5,
    claim:
      "Exit-5 lab orch docs Met-invent clean; assurance/readiness ≠ Exit 5 Met (G5-04)",
    status: assuranceDocsClean ? "pass" : "fail",
    evidence: assuranceDocsClean
      ? "exit5 lab README/REVIEW Met-invent clean + Not Met cite; Met seal stays false"
      : "exit5 lab Met invent or Not Met cite failed",
  });

  // Explicit non-claims — Met seals tip floor on the same report seals returned
  // (CRI-EXIT-MET-SEALS-DENIAL-TAIL-FLOOR-01). Not hard-coded status:pass theater.
  const exitMetSeals = {
    claimsAllSixExitsMet: false as const,
    claimsExit5Met: false as const,
    claimsExit6Met: false as const,
  };
  const metSealsFloorOk = assertExitMetSealsHonestyFloor(exitMetSeals);
  checks.push({
    id: "exit5-not-claimed-met",
    exit: 5,
    claim: "Verifier does not claim Exit 5 Met (lab validation pack grant-dependent)",
    status: metSealsFloorOk ? "pass" : "fail",
    evidence: metSealsFloorOk
      ? "Met seals tip floor: claimsExit5/6/AllSix=false"
      : "Met seals tip floor regression (claimsExit5/6/AllSix must stay false)",
  });
  checks.push({
    id: "exit6-not-claimed-met",
    exit: 6,
    claim: "Verifier does not claim Exit 6 Met (externally gated)",
    status: metSealsFloorOk ? "pass" : "fail",
    evidence: metSealsFloorOk
      ? "Met seals tip floor: claimsExit5/6/AllSix=false"
      : "Met seals tip floor regression (claimsExit5/6/AllSix must stay false)",
  });

  const summary = {
    pass: checks.filter((c) => c.status === "pass").length,
    fail: checks.filter((c) => c.status === "fail").length,
    partial: checks.filter((c) => c.status === "partial").length,
  };

  return {
    createdAt: new Date().toISOString(),
    mission: "CRI-ENTERPRISE-TRANSFORM-05",
    checks,
    summary,
    ...exitMetSeals,
  };
}
