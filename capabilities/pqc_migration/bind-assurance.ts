/**
 * CRI-PQM readiness→assurance bind — SoT after CRI-TRANSFORM-01-B78 leaf
 * extract (TX-P5-PQM fourth isolatable heavy-dep reversible leaf).
 *
 * Extracted from `migration/readiness/bind-assurance.ts` (compatibility
 * re-export retained at old path). Local-first single-operation demo bind
 * only — not fleet orchestration, not production readiness, not a cutover
 * grant; does not authorize production migrate / key rotation or invent
 * ACCEPTED_RISK owners. Deferred assurance SoT remains under
 * `migration/assurance/`. Holds unchanged.
 */

/**
 * Bind the operational readiness demo to durable migration/assurance evidence.
 *
 * Local-first, single-operation path only — not fleet orchestration and not
 * automatic production cert/key replacement. ASSURE-P01-IR closed P0.1
 * containment with PASS_WITH_LIMITATIONS — this bind must not be read as
 * production readiness or an unqualified PASS.
 */
import { createHash } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import {
  runAssuranceMigration,
  type AssuranceRunResult,
} from "../../migration/assurance/run";
import {
  verifyAssuranceStore,
  type AssuranceVerifyReport,
} from "../../migration/assurance/verify";
import type { AssuranceSubjectBinding } from "../../migration/assurance/subject-binding";
import type { ReadinessStepResult } from "./readiness-types";

/**
 * Frozen honesty limitations for readiness→assurance bind (CYCLE-016 tip floor).
 * Single SoT — `bindReadinessToAssurance` and maturity diagnose both pin these.
 */
export const READINESS_ASSURANCE_BIND_LIMITATIONS: readonly string[] = [
  "Local-first single-operation assurance bind — not fleet orchestration.",
  "Does not auto-replace production certificates or keys.",
  "ASSURE-P01-IR closed P0.1 filesystem containment PASS_WITH_LIMITATIONS only — this bind remains local-first single-op and is not production readiness, host-compromise-resistant HMAC, or Bench v4 completion.",
  "Synthetic subjectBinding (demo estate) — not an organizational assessment grant.",
] as const;

export interface ReadinessAssuranceBindOptions {
  /** Demo outDir — assurance runs nest under `<outDir>/assurance`. */
  outDir: string;
  demoId: string;
  estatePath: string;
  /** Optional assessment-derived asset id for subject binding. */
  assetId?: string;
  /** Plaintext used for the bound assurance migration (non-secret demo payload). */
  plaintext?: string;
}

export interface ReadinessAssuranceBindResult {
  assuranceRoot: string;
  storePath: string;
  runId: string;
  operationId: string;
  evidenceContentSha256: string;
  policyFingerprint: string;
  status: AssuranceRunResult["status"];
  verify: AssuranceVerifyReport;
  steps: ReadinessStepResult[];
  ok: boolean;
  limitations: string[];
}

function subjectForDemo(opts: ReadinessAssuranceBindOptions): AssuranceSubjectBinding {
  const estateDigest = createHash("sha256")
    .update(opts.estatePath)
    .digest("hex")
    .slice(0, 16);
  return {
    assessmentId: `readiness-demo-${opts.demoId}`,
    assetId: opts.assetId ?? `estate-${estateDigest}`,
    findingId: `readiness-bind-${estateDigest}`,
    recommendationId: `readiness-rec-${opts.demoId.slice(0, 8)}`,
    assetSubjectSha256: createHash("sha256")
      .update(JSON.stringify({ estatePath: opts.estatePath, demoId: opts.demoId }))
      .digest("hex"),
    boundAt: new Date().toISOString(),
    synthetic: true,
  };
}

/**
 * Execute one durable assurance migration under the readiness outDir,
 * independently verify it, and prove fail-closed negatives for weaker
 * negotiation and missing/wrong content pins.
 */
export function bindReadinessToAssurance(
  opts: ReadinessAssuranceBindOptions,
): ReadinessAssuranceBindResult {
  const assuranceRoot = path.resolve(opts.outDir, "assurance");
  mkdirSync(assuranceRoot, { recursive: true, mode: 0o700 });

  const operationId = `readiness-op-${opts.demoId.slice(0, 8)}`;
  const plaintext =
    opts.plaintext ??
    `readiness-assurance-bind:${opts.demoId.slice(0, 12)}`;
  const subjectBinding = subjectForDemo(opts);
  const steps: ReadinessStepResult[] = [];
  const limitations = [...READINESS_ASSURANCE_BIND_LIMITATIONS];

  const happy = runAssuranceMigration({
    root: assuranceRoot,
    operationId,
    plaintext,
    subjectBinding,
    actor: "migration-readiness-demo",
  });

  const verify = verifyAssuranceStore({
    storePath: happy.storePath,
    expectedOperationId: operationId,
    expectedRunId: happy.runId,
    expectedContentSha256: happy.evidence.contentSha256,
    expectedAssessmentId: subjectBinding.assessmentId,
    expectedAssetId: subjectBinding.assetId,
    expectedFindingId: subjectBinding.findingId,
  });

  const happyOk =
    happy.status === "completed" && verify.outcome === "verification_true";
  steps.push({
    id: "assure-bound-operation-evidence",
    area: "failure-recovery",
    title: "Operation-bound assurance evidence verifies independently",
    status: happyOk ? "pass" : "fail",
    detail: happyOk
      ? `status=${happy.status}; verify=${verify.outcome}; store=${path.basename(happy.storePath)}`
      : `status=${happy.status}; verify=${verify.outcome}; detail=${verify.detail}`,
    evidence: {
      storePath: happy.storePath,
      runId: happy.runId,
      operationId,
      evidenceContentSha256: happy.evidence.contentSha256,
      policyFingerprint: happy.evidence.policy.fingerprint,
      verifyOutcome: verify.outcome,
      subjectBinding: {
        assessmentId: subjectBinding.assessmentId,
        assetId: subjectBinding.assetId,
        findingId: subjectBinding.findingId,
        synthetic: true,
      },
    },
  });

  // Negative: weaker negotiation / fallback must fail closed under assurance.
  const weaker = runAssuranceMigration({
    root: assuranceRoot,
    operationId: `readiness-weaker-${opts.demoId.slice(0, 8)}`,
    plaintext: `${plaintext}:weaker`,
    subjectBinding: {
      ...subjectBinding,
      findingId: `readiness-weaker-${opts.demoId.slice(0, 8)}`,
    },
    attemptWeakerFallback: true,
    actor: "migration-readiness-demo",
  });
  const weakerClosed =
    weaker.status === "failed" && Boolean(weaker.downgradeRejected);
  steps.push({
    id: "assure-weaker-negotiation-fail-closed",
    area: "failure-recovery",
    title: "Assurance path refuses weaker negotiation / fallback",
    status: weakerClosed ? "pass" : "fail",
    detail: weakerClosed
      ? weaker.downgradeRejected!
      : `UNEXPECTED status=${weaker.status}`,
    evidence: {
      status: weaker.status,
      downgradeRejected: weaker.downgradeRejected ?? null,
      storePath: weaker.storePath,
    },
  });

  // Negative: missing / wrong content pin must fail closed.
  const missingPin = verifyAssuranceStore({
    storePath: happy.storePath,
    expectedOperationId: operationId,
    expectedRunId: happy.runId,
    expectedContentSha256:
      "0000000000000000000000000000000000000000000000000000000000000000",
  });
  const pinClosed =
    missingPin.outcome === "verification_false" && missingPin.ok === false;
  steps.push({
    id: "assure-missing-pin-fail-closed",
    area: "failure-recovery",
    title: "Wrong/missing content pin fails closed on verify",
    status: pinClosed ? "pass" : "fail",
    detail: pinClosed
      ? missingPin.detail
      : `UNEXPECTED verify outcome=${missingPin.outcome}`,
    evidence: {
      outcome: missingPin.outcome,
      detail: missingPin.detail,
    },
  });

  // Negative: wrong operationId must be rejected (input_rejected).
  const wrongOp = verifyAssuranceStore({
    storePath: happy.storePath,
    expectedOperationId: "not-the-bound-operation",
    expectedRunId: happy.runId,
  });
  const opClosed =
    wrongOp.outcome === "input_rejected" && wrongOp.ok === false;
  steps.push({
    id: "assure-wrong-operation-id-fail-closed",
    area: "failure-recovery",
    title: "Wrong operationId fails closed on verify",
    status: opClosed ? "pass" : "fail",
    detail: opClosed
      ? wrongOp.detail
      : `UNEXPECTED verify outcome=${wrongOp.outcome}`,
    evidence: {
      outcome: wrongOp.outcome,
      detail: wrongOp.detail,
    },
  });

  const ok = steps.every((s) => s.status === "pass");

  return {
    assuranceRoot,
    storePath: happy.storePath,
    runId: happy.runId,
    operationId,
    evidenceContentSha256: happy.evidence.contentSha256,
    policyFingerprint: happy.evidence.policy.fingerprint,
    status: happy.status,
    verify,
    steps,
    ok,
    limitations,
  };
}
