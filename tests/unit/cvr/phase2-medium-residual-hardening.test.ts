/**
 * CVR-01 Phase 2 Medium residual hardening — M1–M4 + cross-track excerpts.
 */
import { describe, expect, it, beforeEach } from "vitest";
import { mkdtempSync, writeFileSync, unlinkSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  CvrCaseService,
  CvrCaseStore,
  CvrDomainError,
  canonicalJson,
  digestCanonical,
} from "../../../cvr";
import {
  ingestResearchArtifact,
  extractClaimsFromDisclosure,
  assessClaim,
  assessTechnicalScope,
  completeExpertReview,
  isExpertReviewCurrent,
  describeExpertReviewAttestation,
  inspectCaseEvidenceAuthority,
  revalidateAndPersistEvidenceStaleness,
  evaluateDisclosureArtifactIntegrity,
  assertArtifactIntactForConsumption,
} from "../../../cvr/research";

const REPO = path.resolve(__dirname, "../../..");
const FIX = "tests/fixtures/cvr-phase2";

describe("Phase 2 Medium residual hardening M1–M4", () => {
  let store: CvrCaseStore;
  let service: CvrCaseService;
  let caseId: string;

  beforeEach(() => {
    store = new CvrCaseStore(mkdtempSync(path.join(tmpdir(), "cvr-med-")));
    service = new CvrCaseService(store);
    caseId = service.createCase({
      label: "med",
      synthetic: true,
      seed: "med-case",
    }).case.caseId;
  });

  function ingestSensational(seed: string) {
    return ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/sensational-pq-break.json`,
        sourceId: "src-cvr-synthetic",
        seed,
      },
      { repoRoot: REPO },
    );
  }

  it("M1-R1: getCase is metadata-only; inspect detects SUBSTITUTED", () => {
    const ing = ingestSensational("m1r1-d");
    writeFileSync(ing.artifactStoredPath!, '{"tampered":true}');
    const meta = service.getCase(caseId);
    expect(meta.disclosures[ing.disclosure.disclosureId]).toBeTruthy();
    // Raw getCase still returns rows — but inspect marks non-authoritative
    const view = inspectCaseEvidenceAuthority(service, store, caseId);
    expect(view.retrievalContract).toBe(
      "METADATA_ONLY_NOT_INTEGRITY_VERIFIED",
    );
    const d = view.disclosures.find(
      (x) => x.disclosureId === ing.disclosure.disclosureId,
    )!;
    expect(d.evidenceTrusted).toBe(false);
    expect(d.integrity.status).toBe("SUBSTITUTED");
    expect(d.integrity.status).not.toBe("INTACT");
  });

  it("M1-R2: prior successful inspect cannot authorize after modify", () => {
    const ing = ingestSensational("m1r2-d");
    const ok = inspectCaseEvidenceAuthority(service, store, caseId);
    expect(ok.disclosures[0]!.evidenceTrusted).toBe(true);
    writeFileSync(ing.artifactStoredPath!, '{"changed":true}');
    const again = inspectCaseEvidenceAuthority(service, store, caseId);
    expect(again.disclosures[0]!.evidenceTrusted).toBe(false);
  });

  it("M1-R3: missing artifact explicit MISSING", () => {
    const ing = ingestSensational("m1r3-d");
    unlinkSync(ing.artifactStoredPath!);
    const view = inspectCaseEvidenceAuthority(service, store, caseId);
    expect(view.disclosures[0]!.integrity.status).toBe("MISSING");
    expect(view.disclosures[0]!.evidenceTrusted).toBe(false);
  });

  it("M1-R4: same-size substitution detected", () => {
    const ing = ingestSensational("m1r4-d");
    const before = readFileSync(ing.artifactStoredPath!);
    const buf = Buffer.alloc(before.length, 0x41);
    writeFileSync(ing.artifactStoredPath!, buf);
    expect(readFileSync(ing.artifactStoredPath!).length).toBe(before.length);
    const v = evaluateDisclosureArtifactIntegrity(
      store,
      caseId,
      ing.disclosure.disclosureId,
    );
    expect(v.ok).toBe(false);
    expect(v.status).toBe("SUBSTITUTED");
  });

  it("M1-R6: derived assessments non-authoritative after substitute; revalidate persists stale", () => {
    const ing = ingestSensational("m1r6-d");
    const ex = extractClaimsFromDisclosure(
      service,
      caseId,
      ing.disclosure.disclosureId,
    );
    const a = assessClaim(service, caseId, {
      claimId: ex.claims[0]!.claimId,
      seed: "m1r6-a",
    });
    writeFileSync(ing.artifactStoredPath!, '{"x":1}');
    const view = inspectCaseEvidenceAuthority(service, store, caseId);
    const av = view.assessments.find(
      (x) => x.assessmentId === a.assessment.assessmentId,
    )!;
    expect(av.authoritative).toBe(false);
    expect(av.persistedStale).toBe(false); // inspect is read-only
    const after = revalidateAndPersistEvidenceStaleness(service, store, caseId);
    expect(
      after.assessments.find((x) => x.assessmentId === a.assessment.assessmentId)!
        .persistedStale,
    ).toBe(true);
  });

  it("M2-R1: raw COMPLETED without record rejected by store invariants / currency", () => {
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "m2r1-d",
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
      seed: "m2r1-a",
      expertReviewState: "REQUIRED",
    });
    const env = store.loadEnvelope(caseId);
    const forged = JSON.parse(JSON.stringify(env.aggregate)) as typeof env.aggregate;
    forged.researchAssessments[a.assessment.assessmentId]!.expertReviewState =
      "COMPLETED";
    forged.researchAssessments[a.assessment.assessmentId]!.notes = (
      forged.researchAssessments[a.assessment.assessmentId]!.notes || []
    ).filter((n) => !n.startsWith("expertReviewRecord:"));
    expect(() =>
      store.save(forged, { expectedRevision: env.manifest.revision }),
    ).toThrow(/expertReviewRecord|COMPLETED/i);
  });

  it("M2-R2: review digest mismatch → not current after substitute", () => {
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "m2r2-d",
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
      seed: "m2r2-a",
      expertReviewState: "REQUIRED",
    });
    completeExpertReview(service, caseId, {
      assessmentId: a.assessment.assessmentId,
      decision: "ok",
      rationale: "bounded",
      actor: {
        actorId: "r1",
        actorSource: "local-unauthenticated-attestation",
        acknowledgment:
          "REVIEWER_IDENTITY_NOT_CRYPTOGRAPHICALLY_AUTHENTICATED",
      },
    });
    expect(
      isExpertReviewCurrent(service, caseId, a.assessment.assessmentId).current,
    ).toBe(true);
    writeFileSync(ing.artifactStoredPath!, '{"sub":true}');
    const cur = isExpertReviewCurrent(
      service,
      caseId,
      a.assessment.assessmentId,
    );
    expect(cur.current).toBe(false);
    expect(cur.currency).toBe("STALE");
  });

  it("M2-R6: retraction stales review currency", () => {
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "m2r6-d",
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
      seed: "m2r6-a",
      expertReviewState: "REQUIRED",
    });
    completeExpertReview(service, caseId, {
      assessmentId: a.assessment.assessmentId,
      decision: "ok",
      rationale: "ok",
      actor: {
        actorId: "r",
        actorSource: "local-unauthenticated-attestation",
        acknowledgment:
          "REVIEWER_IDENTITY_NOT_CRYPTOGRAPHICALLY_AUTHENTICATED",
      },
    });
    service.enrichDisclosure(caseId, ing.disclosure.disclosureId, {
      correctionStatus: "retracted",
    });
    const cur = isExpertReviewCurrent(
      service,
      caseId,
      a.assessment.assessmentId,
    );
    expect(cur.current).toBe(false);
  });

  it("M3: assertArtifactIntact returns bytes matching digest (Option A)", () => {
    const ing = ingestSensational("m3-d");
    const r = assertArtifactIntactForConsumption(
      service,
      store,
      caseId,
      ing.disclosure.disclosureId,
      "test",
    );
    expect(r.ok).toBe(true);
    expect(r.bytes).toBeTruthy();
    expect(r.observedDigest).toBe(r.expectedDigest);
  });

  it("M3-R1: extract consumes verified bytes — substitute before extract fails", () => {
    const ing = ingestSensational("m3r1-d");
    writeFileSync(ing.artifactStoredPath!, '{"claims":[]}');
    expect(() =>
      extractClaimsFromDisclosure(service, caseId, ing.disclosure.disclosureId),
    ).toThrow(CvrDomainError);
  });

  it("M4-R1: attestation is CLAIMED_UNAUTHENTICATED not authenticated", () => {
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "m4r1-d",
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
      seed: "m4r1-a",
      expertReviewState: "REQUIRED",
    });
    completeExpertReview(service, caseId, {
      assessmentId: a.assessment.assessmentId,
      decision: "ok",
      rationale: "ok",
      actor: {
        actorId: "alice@example.com",
        actorSource: "local-unauthenticated-attestation",
        acknowledgment:
          "REVIEWER_IDENTITY_NOT_CRYPTOGRAPHICALLY_AUTHENTICATED",
      },
    });
    const att = describeExpertReviewAttestation(
      service,
      caseId,
      a.assessment.assessmentId,
    );
    expect(att.identityAssurance).toBe("CLAIMED_UNAUTHENTICATED");
    expect(att.thirdPartyAttestation).toBe(false);
    expect(att.cryptographicallyAuthenticatedReviewer).toBe(false);
    const note = service
      .getCase(caseId)
      .researchAssessments[a.assessment.assessmentId]!.notes.find((n) =>
        n.startsWith("expertReviewRecord:"),
      )!;
    expect(note).toMatch(/CLAIMED_UNAUTHENTICATED/);
    expect(note).not.toMatch(/"identityAssurance":"AUTHENTICATED/);
  });

  it("X1: substitute → inspect non-authoritative + review not current", () => {
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "x1m-d",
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
      seed: "x1m-a",
      expertReviewState: "REQUIRED",
    });
    completeExpertReview(service, caseId, {
      assessmentId: a.assessment.assessmentId,
      decision: "ok",
      rationale: "ok",
      actor: {
        actorId: "r",
        actorSource: "local-unauthenticated-attestation",
        acknowledgment:
          "REVIEWER_IDENTITY_NOT_CRYPTOGRAPHICALLY_AUTHENTICATED",
      },
    });
    writeFileSync(ing.artifactStoredPath!, '{"x":1}');
    const view = inspectCaseEvidenceAuthority(service, store, caseId);
    expect(view.anyEvidenceFailure).toBe(true);
    expect(
      view.assessments.find((x) => x.assessmentId === a.assessment.assessmentId)!
        .authoritative,
    ).toBe(false);
    expect(
      isExpertReviewCurrent(service, caseId, a.assessment.assessmentId).current,
    ).toBe(false);
    expect(() =>
      assessTechnicalScope(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        assessmentId: a.assessment.assessmentId,
        seed: "x1m-s",
      }),
    ).toThrow(/integrity|SUBSTITUTED|STALE/i);
  });

  it("X2: forged COMPLETED+identity via unsafeOverwrite still not current", () => {
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "x2m-d",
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
      seed: "x2m-a",
      expertReviewState: "REQUIRED",
    });
    const env = store.loadEnvelope(caseId);
    const forged = JSON.parse(JSON.stringify(env.aggregate)) as typeof env.aggregate;
    forged.researchAssessments[a.assessment.assessmentId]!.expertReviewState =
      "COMPLETED";
    forged.researchAssessments[a.assessment.assessmentId]!.notes = [
      `expertReviewRecord:${JSON.stringify({
        decision: "forged",
        rationale: "forged",
        actorId: "Eve",
        actorSource: "authenticated",
        identityAssurance: "AUTHENTICATED_HUMAN",
        claimVersion: 1,
        artifactDigest: "deadbeef",
      })}`,
    ];
    const body =
      canonicalJson({
        manifest: {
          ...env.manifest,
          revision: env.manifest.revision + 1,
          aggregateDigest: digestCanonical(forged),
          updatedAt: new Date().toISOString(),
        },
        aggregate: forged,
      }) + "\n";
    store.unsafeOverwriteRaw(caseId, body);
    const cur = isExpertReviewCurrent(
      service,
      caseId,
      a.assessment.assessmentId,
    );
    expect(cur.current).toBe(false);
    expect(cur.currency).toBe("INVALID");
    const att = describeExpertReviewAttestation(
      service,
      caseId,
      a.assessment.assessmentId,
    );
    expect(att.cryptographicallyAuthenticatedReviewer).toBe(false);
  });
});
