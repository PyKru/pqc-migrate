/**
 * E2E-EXP-03 — assessment/asset/finding binding for migration assurance.
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  runAssuranceMigration,
  verifyAssuranceStore,
  authorizeFromRecommendation,
  labSubjectBinding,
  AssuranceSubjectBindingError,
  readEvidence,
} from "../../migration/assurance";

function tmpRoot(): string {
  return mkdtempSync(path.join(tmpdir(), "pqc-subj-bind-"));
}

describe("E2E-EXP-03 assessment-migration binding", () => {
  it("requires subjectBinding on new operations", () => {
    expect(() =>
      runAssuranceMigration({
        root: tmpRoot(),
        operationId: "op-unbound",
        plaintext: "no-binding",
      }),
    ).toThrow(AssuranceSubjectBindingError);
  });

  it("persists assessment/asset/finding on evidence and verifies", () => {
    const binding = labSubjectBinding("e2e-exp-03-happy");
    const run = runAssuranceMigration({
      root: tmpRoot(),
      operationId: "op-bound-001",
      plaintext: "bound-payload",
      subjectBinding: binding,
    });
    expect(run.status).toBe("completed");
    expect(run.evidence.subjectBinding.assessmentId).toBe(binding.assessmentId);
    expect(run.evidence.subjectBinding.assetId).toBe(binding.assetId);
    expect(run.manifest.subjectBinding.assetId).toBe(binding.assetId);

    const ok = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-bound-001",
      expectedAssessmentId: binding.assessmentId,
      expectedAssetId: binding.assetId,
      expectedFindingId: binding.findingId,
    });
    expect(ok.outcome).toBe("verification_true");
  });

  it("rejects assessment ID substitution at verify", () => {
    const binding = labSubjectBinding("e2e-exp-03-sub-a");
    const run = runAssuranceMigration({
      root: tmpRoot(),
      operationId: "op-sub-a",
      plaintext: "x",
      subjectBinding: binding,
    });
    const bad = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-sub-a",
      expectedAssessmentId: "forged-assessment",
      expectedAssetId: binding.assetId,
    });
    expect(bad.ok).toBe(false);
    expect(bad.outcome).toBe("input_rejected");
  });

  it("rejects asset ID substitution at verify", () => {
    const binding = labSubjectBinding("e2e-exp-03-sub-asset");
    const run = runAssuranceMigration({
      root: tmpRoot(),
      operationId: "op-sub-asset",
      plaintext: "x",
      subjectBinding: binding,
    });
    const bad = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-sub-asset",
      expectedAssetId: "other-asset",
    });
    expect(bad.ok).toBe(false);
  });

  it("rejects finding ID substitution at verify", () => {
    const binding = labSubjectBinding("e2e-exp-03-sub-f");
    const run = runAssuranceMigration({
      root: tmpRoot(),
      operationId: "op-sub-f",
      plaintext: "x",
      subjectBinding: binding,
    });
    const bad = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-sub-f",
      expectedFindingId: "other-finding",
    });
    expect(bad.ok).toBe(false);
  });

  it("authorizeFromRecommendation rejects cross-linked recommendation", () => {
    expect(() =>
      authorizeFromRecommendation({
        assessment: {
          assessmentId: "a1",
          assetId: "asset-1",
          findingId: "f1",
        },
        recommendation: {
          id: "r1",
          exposureAssessmentId: "a2",
          assetId: "asset-1",
          findingId: "f1",
        },
      }),
    ).toThrow(/exposureAssessmentId/);
  });

  it("authorizeFromRecommendation builds immutable binding", () => {
    const binding = authorizeFromRecommendation({
      assessment: {
        assessmentId: "a1",
        assetId: "asset-1",
        findingId: "f1",
      },
      recommendation: {
        id: "r1",
        exposureAssessmentId: "a1",
        assetId: "asset-1",
        findingId: "f1",
      },
      synthetic: true,
      boundAt: "2026-01-01T00:00:00.000Z",
    });
    const run = runAssuranceMigration({
      root: tmpRoot(),
      operationId: "op-authz",
      plaintext: "authz",
      subjectBinding: binding,
    });
    expect(run.evidence.subjectBinding.recommendationId).toBe("r1");
    const evidence = readEvidence(run.storePath);
    expect(evidence.subjectBinding.assessmentId).toBe("a1");
  });

  it("resume rejects substituted subjectBinding", () => {
    const binding = labSubjectBinding("e2e-exp-03-resume");
    const crashed = runAssuranceMigration({
      root: tmpRoot(),
      operationId: "op-resume-bind",
      plaintext: "resume-bind",
      subjectBinding: binding,
      crashAfterStage: "migrate-hybrid",
    });
    expect(crashed.status).toBe("crashed");
    expect(() =>
      runAssuranceMigration({
        resume: true,
        storePath: crashed.storePath,
        subjectBinding: {
          ...binding,
          assetId: "substituted-asset",
        },
      }),
    ).toThrow(AssuranceSubjectBindingError);
  });

  it("verification for operation A cannot close assessment for asset B", () => {
    const a = labSubjectBinding("op-a");
    const b = labSubjectBinding("op-b");
    const runA = runAssuranceMigration({
      root: tmpRoot(),
      operationId: "op-a",
      plaintext: "a",
      subjectBinding: a,
    });
    const reused = verifyAssuranceStore({
      storePath: runA.storePath,
      expectedOperationId: "op-a",
      expectedAssessmentId: b.assessmentId,
      expectedAssetId: b.assetId,
    });
    expect(reused.ok).toBe(false);
  });
});
