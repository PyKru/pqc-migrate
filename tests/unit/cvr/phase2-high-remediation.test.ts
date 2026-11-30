/**
 * CVR-01 Phase 2 High-severity remediation regressions (F1–F4 + X1–X8 excerpts).
 * Baseline reproductions were failing at 10017a9; these assert the remediations.
 */
import { describe, expect, it, beforeEach } from "vitest";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  CvrCaseService,
  CvrCaseStore,
  CvrDomainError,
  newCvrId,
} from "../../../cvr";
import {
  ingestResearchArtifact,
  extractClaimsFromDisclosure,
  assessClaim,
  assessTechnicalScope,
  verifyDisclosureArtifact,
  completeExpertReview,
  isExpertReviewCurrent,
  runResearchPipeline,
  normalizeClaim,
} from "../../../cvr/research";

const REPO = path.resolve(__dirname, "../../..");
const FIX = "tests/fixtures/cvr-phase2";

describe("Phase 2 High remediation F1–F4", () => {
  let store: CvrCaseStore;
  let service: CvrCaseService;
  let caseId: string;

  beforeEach(() => {
    store = new CvrCaseStore(mkdtempSync(path.join(tmpdir(), "cvr-hi-")));
    service = new CvrCaseService(store);
    caseId = service.createCase({
      label: "hi",
      synthetic: true,
      seed: "hi-case",
    }).case.caseId;
  });

  it("F1: substitution blocks extract and assess (fail-closed)", () => {
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/sensational-pq-break.json`,
        sourceId: "src-cvr-synthetic",
        seed: "f1-d",
      },
      { repoRoot: REPO },
    );
    expect(verifyDisclosureArtifact(store, caseId, ing.disclosure.disclosureId).ok).toBe(
      true,
    );
    writeFileSync(ing.artifactStoredPath!, '{"tampered":true,"claims":[]}');
    expect(verifyDisclosureArtifact(store, caseId, ing.disclosure.disclosureId).ok).toBe(
      false,
    );
    expect(() =>
      extractClaimsFromDisclosure(service, caseId, ing.disclosure.disclosureId),
    ).toThrow(/EVIDENCE_INTEGRITY|SUBSTITUTED|integrity/i);
    expect(() =>
      extractClaimsFromDisclosure(service, caseId, ing.disclosure.disclosureId, {
        structuredClaims: [
          {
            seed: "f1-bypass",
            primitive: "ML-KEM",
            parameterSet: "ML-KEM-512",
            parameterSetKnown: true,
            outcomeCategory: "PRACTICAL_ATTACK_DEMONSTRATED",
            evidenceReferences: ["x"],
          },
        ],
      }),
    ).toThrow(CvrDomainError);
  });

  it("F1: pipeline halts after substitution between stages", () => {
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/multi-claim.json`,
        sourceId: "src-cvr-synthetic",
        seed: "f1-pipe",
      },
      { repoRoot: REPO },
    );
    extractClaimsFromDisclosure(service, caseId, ing.disclosure.disclosureId);
    writeFileSync(ing.artifactStoredPath!, '{"tampered":true}');
    const claimId = Object.values(service.getCase(caseId).claims)[0]!.claimId;
    expect(() =>
      assessClaim(service, caseId, { claimId, seed: "f1-pipe-a" }),
    ).toThrow(/SUBSTITUTED|digest mismatch|EVIDENCE_INTEGRITY|integrity/i);
  });

  it("F2: practical claims[] cannot independently establish EXACT scope", () => {
    const inj = path.join(REPO, FIX, "hi-f2-inject.json");
    writeFileSync(
      inj,
      JSON.stringify({
        title: "inject",
        body: "Only asymptotic note. No practical attack.",
        claims: [
          {
            seed: "f2-prac",
            primitive: "ML-KEM",
            algorithmFamily: "ML-KEM",
            parameterSet: "ML-KEM-512",
            parameterSetKnown: true,
            outcomeCategory: "PRACTICAL_ATTACK_DEMONSTRATED",
            claimedOutcome: "complete practical break",
            extractionOrigin: "STRUCTURALLY_EXTRACTED",
            evidenceReferences: ["body"],
          },
        ],
      }),
    );
    try {
      const ing = ingestResearchArtifact(
        service,
        store,
        caseId,
        {
          artifactPath: `${FIX}/hi-f2-inject.json`,
          sourceId: "src-cvr-synthetic",
          seed: "f2-d",
        },
        { repoRoot: REPO },
      );
      const ex = extractClaimsFromDisclosure(
        service,
        caseId,
        ing.disclosure.disclosureId,
      );
      const sc = assessTechnicalScope(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        seed: "f2-s",
      });
      expect(sc.scope.scopeConfidence).not.toBe("EXACT");
      expect(sc.scope.scopeConfidence).toBe("REQUIRES_EXPERT_REVIEW");
      expect(sc.scope.relationship).toBe("requires_expert_review");
      expect(() =>
        assessTechnicalScope(service, caseId, {
          claimId: ex.claims[0]!.claimId,
          scopeConfidence: "EXACT",
          seed: "f2-exact-forge",
        }),
      ).toThrow(/EXACT|expert review/i);
    } finally {
      try {
        const { unlinkSync } = require("node:fs") as typeof import("node:fs");
        unlinkSync(inj);
      } catch {
        /* ignore */
      }
    }
  });

  it("F2: ML-DSA-44 isolates sibling parameter sets", () => {
    const d = service.ingestDisclosure(caseId, {
      sourceId: "s",
      sourceType: "synthetic-lab",
      title: "t",
      publisher: "lab",
      content: "x",
      seed: "f2-mldsa-d",
    }).disclosure.disclosureId;
    const cid = newCvrId("claim", { seed: "f2-mldsa-c" });
    service.addClaim(caseId, {
      claimId: cid,
      disclosureId: d,
      claimType: "t",
      algorithmFamily: "ML-DSA",
      parameterSet: "ML-DSA-44",
      parameterSetKnown: true,
      evidenceReferences: ["t"],
      extractionMethod: "test",
      expertReviewStatus: "pending",
      confidence: "medium",
      limitations: [],
    });
    const n = normalizeClaim(service, caseId, cid);
    expect(n.outOfScope).toEqual(
      expect.arrayContaining(["ML-DSA-65", "ML-DSA-87"]),
    );
  });

  it("F3: COMPLETED cannot be forged at assess create", () => {
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "f3-d",
      },
      { repoRoot: REPO },
    );
    const ex = extractClaimsFromDisclosure(
      service,
      caseId,
      ing.disclosure.disclosureId,
    );
    expect(() =>
      assessClaim(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        seed: "f3-forge",
        expertReviewState: "COMPLETED",
      }),
    ).toThrow(/completeExpertReview|COMPLETED/i);
  });

  it("F3: completeExpertReview requires decision/rationale/attestation", () => {
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "f3-ok-d",
      },
      { repoRoot: REPO },
    );
    const ex = extractClaimsFromDisclosure(
      service,
      caseId,
      ing.disclosure.disclosureId,
    );
    const a = assessClaim(service, caseId, {
      claimId: ex.claims[0]!.claimId,
      seed: "f3-ok-a",
      expertReviewState: "REQUIRED",
    });
    expect(() =>
      completeExpertReview(service, caseId, {
        assessmentId: a.assessment.assessmentId,
        decision: "",
        rationale: "x",
        actor: {
          actorId: "r1",
          actorSource: "local-unauthenticated-attestation",
          acknowledgment:
            "REVIEWER_IDENTITY_NOT_CRYPTOGRAPHICALLY_AUTHENTICATED",
        },
      }),
    ).toThrow(/decision|rationale/i);

    const done = completeExpertReview(service, caseId, {
      assessmentId: a.assessment.assessmentId,
      decision: "accept-bounded",
      rationale: "Reduced-round only.",
      actor: {
        actorId: "r1",
        actorSource: "local-unauthenticated-attestation",
        acknowledgment:
          "REVIEWER_IDENTITY_NOT_CRYPTOGRAPHICALLY_AUTHENTICATED",
      },
    });
    expect(done.expertReviewState).toBe("COMPLETED");
    expect(
      isExpertReviewCurrent(service, caseId, done.assessmentId).current,
    ).toBe(true);
  });

  it("F4: retraction auto-stales assessments without explicit propagate", () => {
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/multi-claim.json`,
        sourceId: "src-cvr-synthetic",
        seed: "f4-d",
      },
      { repoRoot: REPO },
    );
    const ex = extractClaimsFromDisclosure(
      service,
      caseId,
      ing.disclosure.disclosureId,
    );
    const a = assessClaim(service, caseId, {
      claimId: ex.claims[0]!.claimId,
      seed: "f4-a",
    });
    assessTechnicalScope(service, caseId, {
      claimId: ex.claims[0]!.claimId,
      assessmentId: a.assessment.assessmentId,
      seed: "f4-s",
    });
    service.enrichDisclosure(caseId, ing.disclosure.disclosureId, {
      correctionStatus: "retracted",
    });
    const after = service.getCase(caseId).researchAssessments[
      a.assessment.assessmentId
    ]!;
    expect(after.stale).toBe(true);
    expect(() =>
      assessClaim(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        seed: "f4-blocked",
      }),
    ).toThrow(/STALE_ASSESSMENT|retracted/i);
  });

  it("X1: substitution + forged exact scope both blocked", () => {
    const pipe = runResearchPipeline(service, store, {
      caseId,
      artifact: {
        artifactPath: `${FIX}/sensational-pq-break.json`,
        sourceId: "src-cvr-synthetic",
        seed: "x1-d",
      },
      repoRoot: REPO,
      assessmentSeed: "x1-a",
      scopeSeed: "x1-s",
    });
    expect(pipe.evidenceVerification.ok).toBe(true);
    writeFileSync(pipe.ingest.artifactStoredPath!, '{"x":1}');
    expect(() =>
      extractClaimsFromDisclosure(
        service,
        caseId,
        pipe.ingest.disclosure.disclosureId,
        {
          structuredClaims: [
            {
              seed: "x1-forge",
              outcomeCategory: "PRACTICAL_ATTACK_DEMONSTRATED",
              parameterSet: "ML-KEM-768",
              parameterSetKnown: true,
              primitive: "ML-KEM",
              evidenceReferences: ["x"],
            },
          ],
        },
      ),
    ).toThrow(/SUBSTITUTED|digest mismatch|EVIDENCE_INTEGRITY|integrity/i);
  });

  it("X3: retraction invalidates exact-scope reuse", () => {
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/sensational-pq-break.json`,
        sourceId: "src-cvr-synthetic",
        seed: "x3-d",
      },
      { repoRoot: REPO },
    );
    const ex = extractClaimsFromDisclosure(
      service,
      caseId,
      ing.disclosure.disclosureId,
    );
    const a = assessClaim(service, caseId, {
      claimId: ex.claims[0]!.claimId,
      seed: "x3-a",
    });
    service.enrichDisclosure(caseId, ing.disclosure.disclosureId, {
      correctionStatus: "retracted",
    });
    expect(
      service.getCase(caseId).researchAssessments[a.assessment.assessmentId]!
        .stale,
    ).toBe(true);
    expect(() =>
      assessTechnicalScope(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        assessmentId: a.assessment.assessmentId,
        seed: "x3-s",
      }),
    ).toThrow(/STALE|retracted|integrity/i);
  });

  it("local ingest uses ALLOWLISTED_LOCAL not AUTHENTICATED", () => {
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/plain.txt`,
        sourceId: "src-cvr-synthetic",
        seed: "auth-label",
      },
      { repoRoot: REPO },
    );
    expect(ing.disclosure.authenticityAssessment).toBe("ALLOWLISTED_LOCAL");
  });
});
