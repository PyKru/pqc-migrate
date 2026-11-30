/**
 * CVR-01 Phase 2 M5 — technical scope assessment.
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
  assessTechnicalScope,
  propagateDisclosureChange,
  completeExpertReview,
} from "../../../cvr/research";

const REPO = path.resolve(__dirname, "../../..");
const FIX = "tests/fixtures/cvr-phase2";

describe("Phase 2 M5 — technical scope", () => {
  let store: CvrCaseStore;
  let service: CvrCaseService;
  let caseId: string;

  beforeEach(() => {
    store = new CvrCaseStore(mkdtempSync(path.join(tmpdir(), "cvr-p2-m5-")));
    service = new CvrCaseService(store);
    caseId = service.createCase({
      label: "m5",
      synthetic: true,
      seed: "m5-case",
    }).case.caseId;
  });

  function load(fixture: string, seed: string) {
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/${fixture}`,
        sourceId: "src-cvr-synthetic",
        seed: `${seed}-d`,
      },
      { repoRoot: REPO },
    );
    const ex = extractClaimsFromDisclosure(
      service,
      caseId,
      ing.disclosure.disclosureId,
    );
    const as = assessClaim(service, caseId, {
      claimId: ex.claims[0]!.claimId,
      seed: `${seed}-a`,
    });
    return { disclosureId: ing.disclosure.disclosureId, claimId: ex.claims[0]!.claimId, assessmentId: as.assessment.assessmentId };
  }

  it("exact scope for parameter-set-specific claim", () => {
    const { claimId, assessmentId } = load("sensational-pq-break.json", "m5-ex");
    const r = assessTechnicalScope(service, caseId, {
      claimId,
      assessmentId,
      seed: "m5-ex-s",
    });
    expect(r.scope.parameterSet).toBe("ML-KEM-512");
    expect(r.scope.scopeConfidence).toMatch(/EXACT|BOUNDED/);
    expect(r.scope.explicitlyOutOfScope).toEqual(
      expect.arrayContaining(["ML-KEM-768", "ML-KEM-1024"]),
    );
  });

  it("bounded scope for reduced-round", () => {
    const { claimId, assessmentId } = load("reduced-round.json", "m5-bd");
    const r = assessTechnicalScope(service, caseId, {
      claimId,
      assessmentId,
      seed: "m5-bd-s",
    });
    expect(r.scope.scopeConfidence).toBe("BOUNDED");
    expect(r.normalized.reducedRound).toBe(true);
  });

  it("broad theoretical / unknown when parameter set missing", () => {
    const { claimId, assessmentId } = load("missing-params.json", "m5-unk");
    const r = assessTechnicalScope(service, caseId, {
      claimId,
      assessmentId,
      seed: "m5-unk-s",
    });
    expect(["UNKNOWN", "BROAD_THEORETICAL", "REQUIRES_EXPERT_REVIEW"]).toContain(
      r.scope.scopeConfidence,
    );
    expect(r.scope.unknownAspects).toEqual(
      expect.arrayContaining(["parameter set"]),
    );
  });

  it("refuses EXACT confidence without parameter set", () => {
    const { claimId } = load("missing-params.json", "m5-refuse");
    expect(() =>
      assessTechnicalScope(service, caseId, {
        claimId,
        scopeConfidence: "EXACT",
        seed: "m5-refuse-s",
      }),
    ).toThrow(CvrDomainError);
  });

  it("correction propagation marks assessments and scopes stale", () => {
    const { claimId, assessmentId, disclosureId } = load(
      "revision-v1.json",
      "m5-corr",
    );
    assessTechnicalScope(service, caseId, {
      claimId,
      assessmentId,
      seed: "m5-corr-s",
    });
    // Ingest correction
    const corr = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/revision-v2-correction.json`,
        sourceId: "src-cvr-synthetic",
        supersedesDisclosureId: disclosureId,
        correctionStatus: "corrected",
        seed: "m5-corr-new",
      },
      { repoRoot: REPO },
    );
    service.enrichDisclosure(caseId, disclosureId, {
      correctionStatus: "superseded",
    });
    const signals = propagateDisclosureChange(service, caseId, disclosureId);
    expect(signals.some((s) => s.kind === "stale_assessment")).toBe(true);
    expect(signals.some((s) => s.kind === "stale_scope")).toBe(true);
    expect(corr.disclosure.correctionStatus).toBe("corrected");
  });

  it("retraction propagation", () => {
    const { claimId, assessmentId, disclosureId } = load(
      "multi-claim.json",
      "m5-ret",
    );
    // multi-claim has 2 claims — scope first only
    assessTechnicalScope(service, caseId, {
      claimId,
      assessmentId,
      seed: "m5-ret-s",
    });
    service.enrichDisclosure(caseId, disclosureId, {
      correctionStatus: "retracted",
    });
    const signals = propagateDisclosureChange(service, caseId, disclosureId);
    expect(signals.some((s) => s.kind === "disclosure_retracted" || s.kind === "stale_assessment")).toBe(
      true,
    );
  });

  it("scope narrowing via new versioned scope record", () => {
    const { claimId, assessmentId } = load("sensational-pq-break.json", "m5-nar");
    // Asymptotic claims stay BOUNDED; EXACT requires authorization + completed review
    completeExpertReview(service, caseId, {
      assessmentId,
      decision: "parameter-set-bounded",
      rationale: "ML-KEM-512 asymptotic only; siblings out of scope.",
      actor: {
        actorId: "reviewer-lab-1",
        actorSource: "local-unauthenticated-attestation",
        acknowledgment:
          "REVIEWER_IDENTITY_NOT_CRYPTOGRAPHICALLY_AUTHENTICATED",
      },
    });
    const broad = assessTechnicalScope(service, caseId, {
      claimId,
      assessmentId,
      relationship: "potentially_affected",
      scopeConfidence: "BOUNDED",
      seed: "m5-nar-1",
    });
    service.markScopeStale(caseId, broad.scope.scopeId, "narrowing");
    const narrow = assessTechnicalScope(service, caseId, {
      claimId,
      assessmentId,
      relationship: "affected",
      scopeConfidence: "EXACT",
      exactScopeAuthorizedByAssessment: true,
      explicitlyOutOfScope: ["ML-KEM-768", "ML-KEM-1024", "practical compromise"],
      seed: "m5-nar-2",
    });
    expect(narrow.scope.scopeConfidence).toBe("EXACT");
    expect(
      service.getCase(caseId).scopes[broad.scope.scopeId]!.stale,
    ).toBe(true);
  });
});
