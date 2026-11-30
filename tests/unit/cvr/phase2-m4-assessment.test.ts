/**
 * CVR-01 Phase 2 M4 — research assessment & expert review.
 */
import { describe, expect, it, beforeEach } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { CvrCaseService, CvrCaseStore, CvrDomainError } from "../../../cvr";
import {
  ingestResearchArtifact,
  extractClaimsFromDisclosure,
  assessClaim,
  detectStaleAssessments,
  transitionExpertReview,
  completeExpertReview,
} from "../../../cvr/research";

const REPO = path.resolve(__dirname, "../../..");
const FIX = "tests/fixtures/cvr-phase2";

describe("Phase 2 M4 — research assessment", () => {
  let store: CvrCaseStore;
  let service: CvrCaseService;
  let caseId: string;
  let claimId: string;
  let disclosureId: string;

  beforeEach(() => {
    store = new CvrCaseStore(mkdtempSync(path.join(tmpdir(), "cvr-p2-m4-")));
    service = new CvrCaseService(store);
    caseId = service.createCase({
      label: "m4",
      synthetic: true,
      seed: "m4-case",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/sensational-pq-break.json`,
        sourceId: "src-cvr-synthetic",
        seed: "m4-disc",
      },
      { repoRoot: REPO },
    );
    disclosureId = ing.disclosure.disclosureId;
    const ex = extractClaimsFromDisclosure(service, caseId, disclosureId);
    claimId = ex.claims[0]!.claimId;
  });

  it("versions assessments and never overwrites", () => {
    const a1 = assessClaim(service, caseId, {
      claimId,
      seed: "m4-a1",
      assessmentConfidence: "high",
      technicalConclusion: "asymptotic only",
    });
    expect(a1.assessment.version).toBe(1);
    expect(a1.assessment.practicalFeasibility).toBe("insufficient_evidence");

    const a2 = assessClaim(service, caseId, {
      claimId,
      seed: "m4-a2",
      supersedesAssessmentId: a1.assessment.assessmentId,
      assessmentConfidence: "medium",
      technicalConclusion: "corrected view",
      replicationStatus: "failed",
      counterevidence: ["failed replication attempt (synthetic)"],
    });
    expect(a2.assessment.version).toBe(2);
    expect(a2.assessment.supersedesAssessmentId).toBe(
      a1.assessment.assessmentId,
    );
    const prior =
      service.getCase(caseId).researchAssessments[a1.assessment.assessmentId]!;
    expect(prior.stale).toBe(true);
    expect(prior.technicalConclusion).toBe("asymptotic only");
  });

  it("supports conflicting independent assessments", () => {
    assessClaim(service, caseId, {
      claimId,
      seed: "m4-ind-1",
      technicalConclusion: "view A",
      assessmentConfidence: "low",
    });
    // Second independent assessment without supersession still versions
    const b = assessClaim(service, caseId, {
      claimId,
      seed: "m4-ind-2",
      technicalConclusion: "view B conflicts",
      assessmentConfidence: "medium",
      correctionsOrDisputes: ["conflicts with view A"],
    });
    expect(b.assessment.version).toBe(2);
    expect(
      Object.values(service.getCase(caseId).researchAssessments).filter(
        (a) => a.claimId === claimId,
      ),
    ).toHaveLength(2);
  });

  it("records failed and successful replication", () => {
    const fail = assessClaim(service, caseId, {
      claimId,
      seed: "m4-rep-f",
      replicationStatus: "failed",
    });
    expect(fail.assessment.replicationStatus).toBe("failed");
    const ok = assessClaim(service, caseId, {
      claimId,
      seed: "m4-rep-ok",
      supersedesAssessmentId: fail.assessment.assessmentId,
      replicationStatus: "succeeded",
      independentReproduction: "partially_substantiated",
    });
    expect(ok.assessment.replicationStatus).toBe("succeeded");
  });

  it("detects stale assessments after retraction", () => {
    const a = assessClaim(service, caseId, {
      claimId,
      seed: "m4-stale",
    });
    service.enrichDisclosure(caseId, disclosureId, {
      correctionStatus: "retracted",
    });
    const stale = detectStaleAssessments(service, caseId, claimId);
    expect(stale.some((x) => x.assessmentId === a.assessment.assessmentId)).toBe(
      true,
    );
  });

  it("expert-review transitions via completeExpertReview", () => {
    const a = assessClaim(service, caseId, {
      claimId,
      seed: "m4-er",
      expertReviewState: "REQUIRED",
    });
    transitionExpertReview(
      service,
      caseId,
      a.assessment.assessmentId,
      "IN_PROGRESS",
    );
    const done = completeExpertReview(service, caseId, {
      assessmentId: a.assessment.assessmentId,
      decision: "accept-with-limitations",
      rationale: "Asymptotic result only; parameter-set isolation required.",
      actor: {
        actorId: "reviewer-lab-1",
        actorSource: "local-unauthenticated-attestation",
        acknowledgment:
          "REVIEWER_IDENTITY_NOT_CRYPTOGRAPHICALLY_AUTHENTICATED",
      },
    });
    expect(done.expertReviewState).toBe("COMPLETED");
    expect(
      done.notes.some((n) => n.startsWith("expertReviewRecord:")),
    ).toBe(true);
  });

  it("refuses COMPLETED from NOT_REQUIRED / status-only paths", () => {
    const a = assessClaim(service, caseId, {
      claimId,
      seed: "m4-er-bad",
      expertReviewState: "NOT_REQUIRED",
    });
    expect(() =>
      transitionExpertReview(
        service,
        caseId,
        a.assessment.assessmentId,
        "COMPLETED",
      ),
    ).toThrow(CvrDomainError);
  });

  it("refuses creating assessment with COMPLETED expert review", () => {
    expect(() =>
      assessClaim(service, caseId, {
        claimId,
        seed: "m4-er-forge",
        expertReviewState: "COMPLETED",
      }),
    ).toThrow(/completeExpertReview|COMPLETED/i);
  });

  it("high confidence theoretical ≠ practical compromise", () => {
    const a = assessClaim(service, caseId, {
      claimId,
      seed: "m4-conf",
      assessmentConfidence: "high",
    });
    expect(a.assessment.assessmentConfidence).toBe("high");
    expect(a.assessment.practicalFeasibility).toBe("insufficient_evidence");
    expect(
      a.assessment.knownLimitations.some((l) =>
        /does not imply practical/i.test(l),
      ),
    ).toBe(true);
  });
});
