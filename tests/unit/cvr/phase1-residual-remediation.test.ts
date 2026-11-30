/**
 * CVR-01 Phase 1 residual remediation — IND-03..06, IND-09.
 */
import { describe, expect, it, beforeEach } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  CvrCaseService,
  CvrCaseStore,
  appendHistoryEntry,
  newCvrId,
  type CvrCaseAggregate,
  type CvrCaseState,
  canTransition,
} from "../../../cvr";

function tmpStore(): CvrCaseStore {
  return new CvrCaseStore(mkdtempSync(path.join(tmpdir(), "cvr-res-")));
}

function seed(svc: CvrCaseService, seedKey: string) {
  const { case: c } = svc.createCase({ label: seedKey, synthetic: true, seed: seedKey });
  const { disclosure } = svc.ingestDisclosure(c.caseId, {
    sourceId: "s",
    sourceType: "synthetic",
    title: "t",
    publisher: "p",
    content: `body-${seedKey}`,
    seed: `${seedKey}-d`,
  });
  const claimId = newCvrId("claim", { seed: `${seedKey}-c` });
  svc.addClaim(c.caseId, {
    claimId,
    disclosureId: disclosure.disclosureId,
    claimType: "x",
    evidenceReferences: [],
    extractionMethod: "manual",
    expertReviewStatus: "pending",
    confidence: "low",
    limitations: [],
  });
  const expId = newCvrId("exposure", { seed: `${seedKey}-e` });
  svc.addExposureAssessment(c.caseId, {
    exposureAssessmentId: expId,
    claimId,
    assetId: "asset-1",
    matchingEvidenceIds: [],
    integrityVerificationReferences: [],
    custodyReferences: [],
    exposureState: "POTENTIALLY_AFFECTED",
    confidence: "medium",
    rationale: ["seed"],
    assessedAt: "2026-11-30T00:00:00.000Z",
    assessmentVersion: 1,
  });
  const recId = newCvrId("recommendation", { seed: `${seedKey}-r` });
  svc.addRecommendation(c.caseId, {
    recommendationId: recId,
    assetId: "asset-1",
    claimId,
    currentCryptographicConfiguration: "RSA",
    targetCryptographicConfiguration: "ML-KEM",
    migrationStrategy: "hybrid",
    compatibilityRequirements: [],
    downgradeConsiderations: [],
    performanceConsiderations: [],
    keyManagementRequirements: [],
    rollbackStrategy: "retain",
    validationRequirements: [],
    residualRisks: [],
    rationale: ["seed"],
  });
  const planId = newCvrId("plan", { seed: `${seedKey}-p` });
  svc.addResponsePlan(c.caseId, {
    responsePlanId: planId,
    disclosureId: disclosure.disclosureId,
    claimIds: [claimId],
    affectedAssetIds: ["asset-1"],
    recommendationIds: [recId],
    planVersion: 1,
    createdAt: "2026-11-30T00:00:00.000Z",
    approvalStatus: "none",
    residualRisks: [],
  });
  svc.setPlanApproval(c.caseId, planId, "approved", "op");
  const opId = newCvrId("operation", { seed: `${seedKey}-op` });
  svc.addOperation(c.caseId, {
    operationId: opId,
    disclosureId: disclosure.disclosureId,
    claimId,
    exposureAssessmentId: expId,
    responsePlanId: planId,
    recommendationId: recId,
    assetId: "asset-1",
    status: "completed",
  });
  return {
    caseId: c.caseId,
    disclosureId: disclosure.disclosureId,
    claimId,
    expId,
    recId,
    planId,
    opId,
  };
}

function walkToValidationPending(svc: CvrCaseService, caseId: string) {
  const pathStates: CvrCaseState[] = [
    "UNDER_ASSESSMENT",
    "EXPOSURE_ASSESSED",
    "PLAN_READY",
    "AWAITING_APPROVAL",
    "APPROVED",
    "IN_PROGRESS",
    "VALIDATION_PENDING",
  ];
  for (const to of pathStates) {
    if (canTransition(svc.getCase(caseId).case.state, to)) {
      svc.transition(caseId, to, `→${to}`);
    }
  }
}

describe("CVR-01 Phase 1 residual remediation IND-03..09", () => {
  let store: CvrCaseStore;
  let svc: CvrCaseService;

  beforeEach(() => {
    store = tmpStore();
    svc = new CvrCaseService(store);
  });

  it("IND-03: blocks RESOLVED when a sibling operation lacks validation", () => {
    const g = seed(svc, "r03");
    const op2 = newCvrId("operation", { seed: "r03-op2" });
    svc.addOperation(g.caseId, {
      operationId: op2,
      disclosureId: g.disclosureId,
      claimId: g.claimId,
      exposureAssessmentId: g.expId,
      responsePlanId: g.planId,
      recommendationId: g.recId,
      assetId: "asset-1",
      status: "completed",
    });
    walkToValidationPending(svc, g.caseId);
    svc.addValidation(g.caseId, {
      validationId: newCvrId("validation", { seed: "r03-v1" }),
      operationId: g.opId,
      assetId: "asset-1",
      expectedCryptographicState: "ML-KEM",
      observedCryptographicState: "ML-KEM",
      evidenceReferences: [],
      artifactIntegrityReferences: [],
      verificationMethod: "lab",
      verifiedAt: "2026-11-30T01:00:00.000Z",
      outcome: "passed",
      residualExposure: "none_identified",
      limitations: [],
      reassessmentRequired: false,
    });
    expect(() => svc.transition(g.caseId, "RESOLVED", "sibling")).toThrow(
      /missing: .*r03-op2|validation for every operation/,
    );
    // Validate sibling → RESOLVED ok
    svc.addValidation(g.caseId, {
      validationId: newCvrId("validation", { seed: "r03-v2" }),
      operationId: op2,
      assetId: "asset-1",
      expectedCryptographicState: "ML-KEM",
      observedCryptographicState: "ML-KEM",
      evidenceReferences: [],
      artifactIntegrityReferences: [],
      verificationMethod: "lab",
      verifiedAt: "2026-11-30T01:01:00.000Z",
      outcome: "passed",
      residualExposure: "none_identified",
      limitations: [],
      reassessmentRequired: false,
    });
    expect(svc.transition(g.caseId, "RESOLVED", "both").case.state).toBe(
      "RESOLVED",
    );
  });

  it("IND-04: blocks RESOLVED when latest validation tip is not_run", () => {
    const g = seed(svc, "r04");
    walkToValidationPending(svc, g.caseId);
    svc.addValidation(g.caseId, {
      validationId: newCvrId("validation", { seed: "r04-pass" }),
      operationId: g.opId,
      assetId: "asset-1",
      expectedCryptographicState: "ML-KEM",
      observedCryptographicState: "ML-KEM",
      evidenceReferences: [],
      artifactIntegrityReferences: [],
      verificationMethod: "lab",
      verifiedAt: "2026-11-30T01:00:00.000Z",
      outcome: "passed",
      residualExposure: "none_identified",
      limitations: [],
      reassessmentRequired: false,
    });
    svc.addValidation(g.caseId, {
      validationId: newCvrId("validation", { seed: "r04-nr" }),
      operationId: g.opId,
      assetId: "asset-1",
      expectedCryptographicState: "ML-KEM",
      observedCryptographicState: "unknown",
      evidenceReferences: [],
      artifactIntegrityReferences: [],
      verificationMethod: "lab",
      verifiedAt: "2026-11-30T02:00:00.000Z",
      outcome: "not_run",
      residualExposure: "validation_inconclusive",
      limitations: [],
      reassessmentRequired: true,
    });
    expect(() => svc.transition(g.caseId, "RESOLVED", "not_run tip")).toThrow(
      /outcome=passed.*not_run|got not_run/,
    );
  });

  it("IND-05: rejects history without case_created genesis", () => {
    const g = seed(svc, "r05");
    walkToValidationPending(svc, g.caseId);
    svc.addValidation(g.caseId, {
      validationId: newCvrId("validation", { seed: "r05-v" }),
      operationId: g.opId,
      assetId: "asset-1",
      expectedCryptographicState: "ML-KEM",
      observedCryptographicState: "ML-KEM",
      evidenceReferences: [],
      artifactIntegrityReferences: [],
      verificationMethod: "lab",
      verifiedAt: "2026-11-30T01:00:00.000Z",
      outcome: "passed",
      residualExposure: "none_identified",
      limitations: [],
      reassessmentRequired: false,
    });
    const env = store.loadEnvelope(g.caseId);
    const forged = structuredClone(env.aggregate) as CvrCaseAggregate;
    forged.history = [
      appendHistoryEntry({
        caseId: g.caseId,
        sequence: 1,
        kind: "state_transition",
        summary: "no genesis",
        payload: {
          from: "VALIDATION_PENDING",
          to: "RESOLVED",
          reason: "forge",
        },
        seed: "r05-h",
      }),
    ];
    forged.case.state = "RESOLVED";
    expect(() =>
      store.save(forged, { expectedRevision: env.manifest.revision }),
    ).toThrow(/case_created/);
  });

  it("IND-06: requires expectedRevision on save (no blind overwrite)", () => {
    const g = seed(svc, "r06");
    const env = store.loadEnvelope(g.caseId);
    const agg = structuredClone(env.aggregate) as CvrCaseAggregate;
    agg.case.label = "blind";
    // @ts-expect-error intentional missing CAS
    expect(() => store.save(agg)).toThrow(/expectedRevision/);
    // @ts-expect-error intentional
    expect(() => store.save(agg, {})).toThrow(/expectedRevision/);
    store.save(agg, { expectedRevision: env.manifest.revision });
    expect(() =>
      store.save(agg, { expectedRevision: env.manifest.revision }),
    ).toThrow(/revision mismatch/);
  });

  it("IND-09: new assessment invalidates approval; residual closure requires binding", () => {
    const g = seed(svc, "r09");
    const plan = svc.getCase(g.caseId).plans[g.planId]!;
    expect(plan.approvalStatus).toBe("approved");
    expect(plan.approvalBinding?.planVersion).toBe(1);
    expect(plan.approvalBinding?.exposureAssessmentIds).toContain(g.expId);

    walkToValidationPending(svc, g.caseId);
    svc.acceptResidualRisk(g.caseId, {
      acceptedBy: "ciso",
      rationale: "ok",
      planId: g.planId,
    });
    const acc = svc.getCase(g.caseId).case.residualRiskAcceptance!;
    expect(acc.planVersion).toBe(1);
    expect(acc.approvalBinding.planId).toBe(g.planId);

    // New research assessment for plan claim → invalidate approval
    svc.addResearchAssessment(g.caseId, {
      assessmentId: newCvrId("research", { seed: "r09-ra" }),
      claimId: g.claimId,
      version: 1,
      assessedAt: "2026-11-30T03:00:00.000Z",
      sourceAuthenticity: "UNVERIFIED",
      researchProvenance: "lab",
      technicalSubstantiation: "insufficient_evidence",
      peerReviewOrPublicationStatus: "none",
      independentReproduction: "unassessed",
      attackModelClarity: "n/a",
      complexityAssumptions: "n/a",
      practicalFeasibility: "requires_expert_review",
      implementationSpecificity: "n/a",
      knownLimitations: [],
      correctionsOrDisputes: [],
      notes: ["post-approval"],
    });
    expect(svc.getCase(g.caseId).plans[g.planId]!.approvalStatus).toBe(
      "invalidated",
    );
    expect(() =>
      svc.transition(g.caseId, "CLOSED_WITH_RESIDUAL_RISK", "stale bind"),
    ).toThrow(/currently approved plan|approvalBinding|stale/);
  });
});
