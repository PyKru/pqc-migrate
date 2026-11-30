/**
 * CVR-01 Phase 1 — domain model & case lifecycle tests.
 */
import { describe, expect, it, beforeEach } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  CvrCaseService,
  CvrCaseStore,
  CvrDomainError,
  canTransition,
  allowedTransitions,
  newCvrId,
  contentSha256,
  rejectCrossCaseAttach,
  verifyHistoryChain,
  CVR_CASE_STATES,
} from "../../../cvr";

function tmpStore(): CvrCaseStore {
  const dir = mkdtempSync(path.join(tmpdir(), "cvr-p1-"));
  return new CvrCaseStore(dir);
}

describe("CVR-01 Phase 1 domain lifecycle", () => {
  let store: CvrCaseStore;
  let svc: CvrCaseService;

  beforeEach(() => {
    store = tmpStore();
    svc = new CvrCaseService(store);
  });

  it("creates a case in INGESTED with assurance boundary notes", () => {
    const agg = svc.createCase({ label: "lab-1", synthetic: true, seed: "case-a" });
    expect(agg.case.state).toBe("INGESTED");
    expect(agg.case.caseId).toMatch(/^cvr-case-/);
    expect(agg.case.packageVersion).toBe("0.1.0");
    expect(agg.history).toHaveLength(1);
    expect(agg.case.assuranceBoundaryNotes.some((n) => /INV-CUST/.test(n))).toBe(
      true,
    );
  });

  it("rejects duplicate case id (deterministic seed)", () => {
    svc.createCase({ label: "a", seed: "dup-case" });
    expect(() => svc.createCase({ label: "b", seed: "dup-case" })).toThrow(
      CvrDomainError,
    );
    try {
      svc.createCase({ label: "b", seed: "dup-case" });
    } catch (e) {
      expect((e as CvrDomainError).code).toBe("DUPLICATE_CASE");
    }
  });

  it("enforces valid and invalid state transitions", () => {
    const { case: c } = svc.createCase({ label: "t", seed: "trans-1" });
    expect(canTransition("INGESTED", "UNDER_ASSESSMENT")).toBe(true);
    expect(canTransition("INGESTED", "RESOLVED")).toBe(false);
    expect(allowedTransitions("INGESTED")).toContain("UNDER_ASSESSMENT");

    svc.transition(c.caseId, "UNDER_ASSESSMENT", "start");
    expect(() =>
      svc.transition(c.caseId, "RESOLVED", "skip validation"),
    ).toThrow(/Invalid case transition/);

    // RESOLVED only from VALIDATION_PENDING
    svc.transition(c.caseId, "EXPOSURE_ASSESSED", "exp");
    svc.transition(c.caseId, "PLAN_READY", "plan");
    svc.transition(c.caseId, "AWAITING_APPROVAL", "await");
    svc.transition(c.caseId, "APPROVED", "ok");
    svc.transition(c.caseId, "IN_PROGRESS", "go");
    svc.transition(c.caseId, "VALIDATION_PENDING", "validate");
    // RESOLVED without successful validation must fail (see adversarial suite)
    expect(() => svc.transition(c.caseId, "RESOLVED", "no validation")).toThrow(
      /validation for every operation|outcome=passed|at least one/,
    );
    expect(CVR_CASE_STATES).toContain("REASSESSMENT_REQUIRED");
  });

  it("dedupes disclosure by content digest within a case", () => {
    const { case: c } = svc.createCase({ label: "d", seed: "disc-1" });
    const body = "synthetic disclosure body v1";
    const r1 = svc.ingestDisclosure(c.caseId, {
      sourceId: "src-1",
      sourceType: "synthetic-lab",
      title: "D1",
      publisher: "lab",
      content: body,
      seed: "disc-a",
    });
    expect(r1.created).toBe(true);
    expect(r1.disclosure.contentDigest).toBe(contentSha256(body));
    const r2 = svc.ingestDisclosure(c.caseId, {
      sourceId: "src-1",
      sourceType: "synthetic-lab",
      title: "D1-again",
      publisher: "lab",
      content: body,
      seed: "disc-b",
    });
    expect(r2.created).toBe(false);
    expect(r2.disclosure.disclosureId).toBe(r1.disclosure.disclosureId);
    expect(Object.keys(svc.getCase(c.caseId).disclosures)).toHaveLength(1);
  });

  it("rejects missing relationships when adding claims", () => {
    const { case: c } = svc.createCase({ label: "rel", seed: "rel-1" });
    expect(() =>
      svc.addClaim(c.caseId, {
        claimId: newCvrId("claim", { seed: "c1" }),
        disclosureId: "cvr-disc-missing",
        claimType: "mathematical-cryptanalysis",
        evidenceReferences: [],
        extractionMethod: "manual-phase1",
        expertReviewStatus: "pending",
        confidence: "unknown",
        limitations: [],
      }),
    ).toThrow(/disclosureId not in case/);
  });

  it("versions research assessments and preserves supersession history", () => {
    const { case: c } = svc.createCase({ label: "ra", seed: "ra-1" });
    const { disclosure } = svc.ingestDisclosure(c.caseId, {
      sourceId: "s",
      sourceType: "synthetic",
      title: "t",
      publisher: "p",
      content: "paper-v1",
      seed: "d1",
    });
    const claimId = newCvrId("claim", { seed: "claim-ra" });
    svc.addClaim(c.caseId, {
      claimId,
      disclosureId: disclosure.disclosureId,
      claimType: "parameter-set-weakness",
      parameterSet: "ML-KEM-512",
      evidenceReferences: ["p1"],
      extractionMethod: "manual-phase1",
      expertReviewStatus: "pending",
      confidence: "low",
      limitations: ["phase-1 stub"],
    });
    const a1 = newCvrId("research", { seed: "ra-v1" });
    svc.addResearchAssessment(c.caseId, {
      assessmentId: a1,
      claimId,
      version: 1,
      assessedAt: "2026-11-30T00:00:00.000Z",
      sourceAuthenticity: "UNVERIFIED",
      researchProvenance: "lab",
      technicalSubstantiation: "insufficient_evidence",
      peerReviewOrPublicationStatus: "none",
      independentReproduction: "unassessed",
      attackModelClarity: "unclear",
      complexityAssumptions: "unknown",
      practicalFeasibility: "requires_expert_review",
      implementationSpecificity: "unknown",
      knownLimitations: [],
      correctionsOrDisputes: [],
      notes: ["v1"],
    });
    expect(() =>
      svc.addResearchAssessment(c.caseId, {
        assessmentId: newCvrId("research", { seed: "ra-bad"}),
        claimId,
        version: 1,
        assessedAt: "2026-11-30T00:00:01.000Z",
        sourceAuthenticity: "UNVERIFIED",
        researchProvenance: "lab",
        technicalSubstantiation: "unassessed",
        peerReviewOrPublicationStatus: "none",
        independentReproduction: "unassessed",
        attackModelClarity: "n/a",
        complexityAssumptions: "n/a",
        practicalFeasibility: "unassessed",
        implementationSpecificity: "n/a",
        knownLimitations: [],
        correctionsOrDisputes: [],
        notes: [],
      }),
    ).toThrow(/version must be 2/);

    const a2 = newCvrId("research", { seed: "ra-v2" });
    const agg = svc.addResearchAssessment(c.caseId, {
      assessmentId: a2,
      claimId,
      version: 2,
      assessedAt: "2026-11-30T00:00:02.000Z",
      sourceAuthenticity: "ALLOWLISTED_LOCAL",
      researchProvenance: "lab-corrected",
      technicalSubstantiation: "theoretically_plausible",
      peerReviewOrPublicationStatus: "none",
      independentReproduction: "unassessed",
      attackModelClarity: "clearer",
      complexityAssumptions: "asymptotic",
      practicalFeasibility: "insufficient_evidence",
      implementationSpecificity: "parameter-set",
      knownLimitations: ["synthetic"],
      correctionsOrDisputes: ["corrects v1"],
      supersedesAssessmentId: a1,
      notes: ["v2"],
    });
    expect(agg.researchAssessments[a1]).toBeDefined();
    expect(agg.researchAssessments[a2]!.supersedesAssessmentId).toBe(a1);
    expect(verifyHistoryChain(agg.history).ok).toBe(true);
  });

  it("rejects cross-case entity substitution", () => {
    const a = svc.createCase({ label: "A", seed: "iso-a" });
    const b = svc.createCase({ label: "B", seed: "iso-b" });
    expect(() =>
      rejectCrossCaseAttach(svc, a.case.caseId, b.case.caseId, "exposure"),
    ).toThrow(/cross-case substitution/);
    try {
      rejectCrossCaseAttach(svc, a.case.caseId, b.case.caseId, "exposure");
    } catch (e) {
      expect((e as CvrDomainError).code).toBe("CROSS_CASE_ISOLATION");
    }
  });

  it("persists across restart/reload and detects corruption", () => {
    const root = store.rootDir;
    const { case: c } = svc.createCase({ label: "persist", seed: "pers-1" });
    svc.ingestDisclosure(c.caseId, {
      sourceId: "s",
      sourceType: "synthetic",
      title: "t",
      publisher: "p",
      content: "bytes",
      seed: "pd",
    });
    const reloaded = new CvrCaseService(new CvrCaseStore(root));
    const again = reloaded.getCase(c.caseId);
    expect(again.case.label).toBe("persist");
    expect(Object.keys(again.disclosures)).toHaveLength(1);
    expect(verifyHistoryChain(again.history).ok).toBe(true);

    // Corrupt aggregate digest
    const st = new CvrCaseStore(root);
    st.unsafeOverwriteRaw(
      c.caseId,
      JSON.stringify({
        manifest: {
          kind: "pqc-migrate-cvr-case-store",
          schemaVersion: "1.0.0",
          packageVersion: "0.1.0",
          caseId: c.caseId,
          updatedAt: "t",
          aggregateDigest: "00".repeat(32),
          revision: 99,
        },
        aggregate: again,
      }),
    );
    expect(() => reloaded.getCase(c.caseId)).toThrow(/aggregate digest mismatch/);
  });

  it("rejects concurrent updates via revision token", () => {
    const { case: c } = svc.createCase({ label: "conc", seed: "conc-1" });
    const env = store.loadEnvelope(c.caseId);
    const agg = JSON.parse(JSON.stringify(env.aggregate));
    agg.case.label = "writer-1";
    store.save(agg, { expectedRevision: env.manifest.revision });
    expect(() =>
      store.save(agg, { expectedRevision: env.manifest.revision }),
    ).toThrow(/revision mismatch/);
  });

  it("invalidates prior approval when plan is superseded", () => {
    const { case: c } = svc.createCase({ label: "plan", seed: "plan-1" });
    const { disclosure } = svc.ingestDisclosure(c.caseId, {
      sourceId: "s",
      sourceType: "synthetic",
      title: "t",
      publisher: "p",
      content: "x",
      seed: "pl-d",
    });
    const claimId = newCvrId("claim", { seed: "pl-c" });
    svc.addClaim(c.caseId, {
      claimId,
      disclosureId: disclosure.disclosureId,
      claimType: "unknown",
      evidenceReferences: [],
      extractionMethod: "manual",
      expertReviewStatus: "pending",
      confidence: "unknown",
      limitations: [],
    });
    const recId = newCvrId("recommendation", { seed: "pl-r" });
    svc.addRecommendation(c.caseId, {
      recommendationId: recId,
      assetId: "asset-1",
      claimId,
      currentCryptographicConfiguration: "unknown",
      targetCryptographicConfiguration: "TBD",
      migrationStrategy: "phase-1-stub",
      compatibilityRequirements: [],
      downgradeConsiderations: [],
      performanceConsiderations: [],
      keyManagementRequirements: [],
      rollbackStrategy: "none",
      validationRequirements: [],
      residualRisks: [],
      rationale: ["stub"],
    });
    const planId = newCvrId("plan", { seed: "pl-p1" });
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
    svc.setPlanApproval(c.caseId, planId, "approved", "operator-yes");
    expect(svc.getCase(c.caseId).plans[planId]!.approvalStatus).toBe("approved");

    const plan2 = newCvrId("plan", { seed: "pl-p2" });
    const after = svc.supersedePlan(c.caseId, planId, {
      responsePlanId: plan2,
      disclosureId: disclosure.disclosureId,
      claimIds: [claimId],
      affectedAssetIds: ["asset-1"],
      recommendationIds: [recId],
      planVersion: 2,
      createdAt: "2026-11-30T00:00:01.000Z",
      approvalStatus: "none",
      residualRisks: ["plan changed"],
    });
    expect(after.plans[planId]!.approvalStatus).toBe("invalidated");
    expect(after.plans[plan2]!.supersedesPlanId).toBe(planId);
  });

  it("binds operations to plan/recommendation/exposure and rejects missing links", () => {
    const { case: c } = svc.createCase({ label: "op", seed: "op-1" });
    const { disclosure } = svc.ingestDisclosure(c.caseId, {
      sourceId: "s",
      sourceType: "synthetic",
      title: "t",
      publisher: "p",
      content: "op-body",
      seed: "op-d",
    });
    const claimId = newCvrId("claim", { seed: "op-c" });
    svc.addClaim(c.caseId, {
      claimId,
      disclosureId: disclosure.disclosureId,
      claimType: "unknown",
      evidenceReferences: [],
      extractionMethod: "manual",
      expertReviewStatus: "pending",
      confidence: "unknown",
      limitations: [],
    });
    const expId = newCvrId("exposure", { seed: "op-e" });
    svc.addExposureAssessment(c.caseId, {
      exposureAssessmentId: expId,
      claimId,
      assetId: "asset-x",
      matchingEvidenceIds: [],
      integrityVerificationReferences: [],
      custodyReferences: [],
      exposureState: "UNKNOWN",
      confidence: "unknown",
      rationale: ["phase-1 stub — not a computed exposure"],
      assessedAt: "2026-11-30T00:00:00.000Z",
      assessmentVersion: 1,
    });
    const recId = newCvrId("recommendation", { seed: "op-r" });
    svc.addRecommendation(c.caseId, {
      recommendationId: recId,
      assetId: "asset-x",
      claimId,
      currentCryptographicConfiguration: "?",
      targetCryptographicConfiguration: "?",
      migrationStrategy: "none",
      compatibilityRequirements: [],
      downgradeConsiderations: [],
      performanceConsiderations: [],
      keyManagementRequirements: [],
      rollbackStrategy: "n/a",
      validationRequirements: ["independent runtime observe"],
      residualRisks: [],
      rationale: ["stub"],
    });
    const planId = newCvrId("plan", { seed: "op-p" });
    svc.addResponsePlan(c.caseId, {
      responsePlanId: planId,
      disclosureId: disclosure.disclosureId,
      claimIds: [claimId],
      affectedAssetIds: ["asset-x"],
      recommendationIds: [recId],
      planVersion: 1,
      createdAt: "2026-11-30T00:00:00.000Z",
      approvalStatus: "approved",
      residualRisks: [],
    });
    expect(() =>
      svc.addOperation(c.caseId, {
        operationId: newCvrId("operation", { seed: "op-bad" }),
        disclosureId: disclosure.disclosureId,
        claimId,
        exposureAssessmentId: expId,
        responsePlanId: planId,
        recommendationId: newCvrId("recommendation", { seed: "missing-rec" }),
        assetId: "asset-x",
        status: "planned",
      }),
    ).toThrow(/recommendationId missing/);

    const opId = newCvrId("operation", { seed: "op-ok" });
    svc.addOperation(c.caseId, {
      operationId: opId,
      disclosureId: disclosure.disclosureId,
      claimId,
      exposureAssessmentId: expId,
      responsePlanId: planId,
      recommendationId: recId,
      assetId: "asset-x",
      assuranceRunReference: "ref-only-phase1",
      status: "planned",
    });
    const valId = newCvrId("validation", { seed: "op-v" });
    const after = svc.addValidation(c.caseId, {
      validationId: valId,
      operationId: opId,
      assetId: "asset-x",
      expectedCryptographicState: "TBD",
      observedCryptographicState: "unchanged",
      evidenceReferences: [],
      artifactIntegrityReferences: [],
      verificationMethod: "phase-1-stub",
      verifiedAt: "2026-11-30T00:00:02.000Z",
      outcome: "failed",
      residualExposure: "validation_inconclusive",
      limitations: ["Phase 1 does not execute migration"],
      reassessmentRequired: true,
    });
    expect(after.validations[valId]!.outcome).toBe("failed");
    expect(after.operations[opId]!.verificationId).toBe(valId);
  });

  it("does not treat command-shaped success as case RESOLVED without validation transition", () => {
    const { case: c } = svc.createCase({ label: "false-success", seed: "fs-1" });
    // Domain rule: cannot jump to RESOLVED from INGESTED/APPROVED/IN_PROGRESS
    expect(canTransition("IN_PROGRESS", "RESOLVED")).toBe(false);
    expect(canTransition("VALIDATION_PENDING", "RESOLVED")).toBe(true);
    expect(c.state).toBe("INGESTED");
  });
});
