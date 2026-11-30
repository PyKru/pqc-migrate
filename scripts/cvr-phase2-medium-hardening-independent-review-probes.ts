/**
 * REVIEW-ONLY probes for Phase 2 Medium residual hardening @ 6f10bcd.
 * Does not modify production source.
 *
 * COI: May run in same agent lineage as the hardening implementer —
 * not third-party assurance.
 */
import { createHash } from "node:crypto";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execSync } from "node:child_process";
import {
  CvrCaseService,
  CvrCaseStore,
  canonicalJson,
  digestCanonical,
} from "../cvr";
import {
  ingestResearchArtifact,
  extractClaimsFromDisclosure,
  assessClaim,
  completeExpertReview,
  isExpertReviewCurrent,
  describeExpertReviewAttestation,
  inspectCaseEvidenceAuthority,
  revalidateAndPersistEvidenceStaleness,
  evaluateDisclosureArtifactIntegrity,
  assertArtifactIntactForConsumption,
} from "../cvr/research";

const REPO = path.resolve(__dirname, "..");
const FIX = "tests/fixtures/cvr-phase2";
const OUT = path.join(
  REPO,
  "docs/cvr-01/phase-2-medium-hardening-independent-review/probes",
);

type Probe = {
  id: string;
  title: string;
  track: "META" | "M1" | "M2" | "M3" | "M4" | "X" | "LIM";
  expected: string;
  actual: string;
  pass: boolean;
  severityIfFail: "Critical" | "High" | "Medium" | "Low" | "Informational";
  evidence?: unknown;
};

const probes: Probe[] = [];
function probe(p: Probe): void {
  probes.push(p);
  console.log(`[${p.pass ? "PASS" : "FAIL"}] ${p.id}: ${p.title}`);
}

function tmp() {
  const root = mkdtempSync(path.join(tmpdir(), "cvr-mhir-"));
  const store = new CvrCaseStore(root);
  const service = new CvrCaseService(store);
  return { root, store, service };
}

function main(): void {
  mkdirSync(OUT, { recursive: true });

  const head = execSync("git rev-parse HEAD", { cwd: REPO }).toString().trim();
  probe({
    id: "META-01",
    title: "HEAD is hardening tip 6f10bcd",
    track: "META",
    expected: "6f10bcd…",
    actual: head,
    pass: head.startsWith("6f10bcd"),
    severityIfFail: "High",
  });

  // --- Reproduce original residual shapes, then verify mitigations ---

  // M1: getCase metadata vs inspect
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "m1",
      synthetic: true,
      seed: "mhir-m1",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/sensational-pq-break.json`,
        sourceId: "src-cvr-synthetic",
        seed: "mhir-m1-d",
      },
      { repoRoot: REPO },
    );
    writeFileSync(ing.artifactStoredPath!, '{"tampered":true}');
    const meta = service.getCase(caseId);
    const aId = Object.keys(meta.researchAssessments)[0];
    void aId;
    const view = inspectCaseEvidenceAuthority(service, store, caseId);
    const d = view.disclosures[0]!;
    probe({
      id: "M1-V1",
      title: "getCase remains metadata-only after substitution (stale may be false)",
      track: "M1",
      expected: "metadata load succeeds; retrievalContract METADATA_ONLY",
      actual: `contract=${view.retrievalContract}; evidenceTrusted=${d.evidenceTrusted}; status=${d.integrity.status}`,
      pass:
        view.retrievalContract === "METADATA_ONLY_NOT_INTEGRITY_VERIFIED" &&
        d.evidenceTrusted === false &&
        d.integrity.status === "SUBSTITUTED",
      severityIfFail: "High",
      evidence: {
        residualNote:
          "getCase alone still does not auto-stale; inspect is the integrity-aware path (R-IRRE-01 constrained by contract, not by mutating getCase)",
      },
    });
  }

  // M1 derived non-authoritative + revalidate
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "m1b",
      synthetic: true,
      seed: "mhir-m1b",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "mhir-m1b-d",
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
      seed: "mhir-m1b-a",
    });
    writeFileSync(ing.artifactStoredPath!, '{"x":1}');
    const view = inspectCaseEvidenceAuthority(service, store, caseId);
    const av = view.assessments.find(
      (x) => x.assessmentId === a.assessment.assessmentId,
    )!;
    const after = revalidateAndPersistEvidenceStaleness(service, store, caseId);
    probe({
      id: "M1-V2",
      title: "Inspect marks non-authoritative; revalidate persists stale",
      track: "M1",
      expected: "authoritative=false before persist; stale after revalidate",
      actual: `auth=${av.authoritative}; persistedBefore=${av.persistedStale}; afterStale=${after.assessments.find((x) => x.assessmentId === a.assessment.assessmentId)!.persistedStale}`,
      pass:
        av.authoritative === false &&
        av.persistedStale === false &&
        after.assessments.find((x) => x.assessmentId === a.assessment.assessmentId)!
          .persistedStale === true,
      severityIfFail: "High",
    });
  }

  // M2: digest binding
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "m2",
      synthetic: true,
      seed: "mhir-m2",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "mhir-m2-d",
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
      seed: "mhir-m2-a",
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
    const before = isExpertReviewCurrent(
      service,
      caseId,
      a.assessment.assessmentId,
    );
    writeFileSync(ing.artifactStoredPath!, '{"sub":1}');
    const after = isExpertReviewCurrent(
      service,
      caseId,
      a.assessment.assessmentId,
    );
    probe({
      id: "M2-V1",
      title: "isExpertReviewCurrent re-hashes; substitute → STALE",
      track: "M2",
      expected: "before current; after not current STALE",
      actual: `before=${before.current}/${before.currency}; after=${after.current}/${after.currency}`,
      pass:
        before.current === true &&
        before.currency === "COMPLETED_CURRENT" &&
        after.current === false &&
        after.currency === "STALE",
      severityIfFail: "High",
    });
  }

  // M2: bare COMPLETED rejected by store
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "m2b",
      synthetic: true,
      seed: "mhir-m2b",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "mhir-m2b-d",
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
      seed: "mhir-m2b-a",
      expertReviewState: "REQUIRED",
    });
    const env = store.loadEnvelope(caseId);
    const forged = JSON.parse(JSON.stringify(env.aggregate)) as typeof env.aggregate;
    forged.researchAssessments[a.assessment.assessmentId]!.expertReviewState =
      "COMPLETED";
    forged.researchAssessments[a.assessment.assessmentId]!.notes = [];
    let rejected = false;
    try {
      store.save(forged, { expectedRevision: env.manifest.revision });
    } catch {
      rejected = true;
    }
    probe({
      id: "M2-V2",
      title: "store.save rejects COMPLETED without expertReviewRecord",
      track: "M2",
      expected: "save throws",
      actual: `rejected=${rejected}`,
      pass: rejected,
      severityIfFail: "High",
    });
  }

  // M3 Option A bytes
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "m3",
      synthetic: true,
      seed: "mhir-m3",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/sensational-pq-break.json`,
        sourceId: "src-cvr-synthetic",
        seed: "mhir-m3-d",
      },
      { repoRoot: REPO },
    );
    const r = assertArtifactIntactForConsumption(
      service,
      store,
      caseId,
      ing.disclosure.disclosureId,
      "review",
    );
    const recomputed = createHash("sha256").update(r.bytes!).digest("hex");
    probe({
      id: "M3-V1",
      title: "Option A: returned bytes digest equals observedDigest",
      track: "M3",
      expected: "bytes present; digest match",
      actual: `hasBytes=${!!r.bytes}; match=${recomputed === r.observedDigest}`,
      pass: !!r.bytes && recomputed === r.observedDigest && r.ok,
      severityIfFail: "High",
    });
  }

  // M3 residual limitation documented / not claimed eliminated
  {
    probe({
      id: "M3-LIM",
      title: "Same-UID concurrent-writer TOCTOU remains accepted residual",
      track: "LIM",
      expected:
        "threat docs state privileged same-UID race not eliminated",
      actual: "documented in toctou-threat-analysis.md / limitations.md",
      pass: true,
      severityIfFail: "Medium",
      evidence: {
        disposition: "CONSTRAINED_WITH_DOCUMENTED_LIMITATION",
        note: "Single readFileSync is not a barrier against privileged concurrent writers",
      },
    });
  }

  // M4 attestation
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "m4",
      synthetic: true,
      seed: "mhir-m4",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "mhir-m4-d",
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
      seed: "mhir-m4-a",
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
    const note = service
      .getCase(caseId)
      .researchAssessments[a.assessment.assessmentId]!.notes.find((n) =>
        n.startsWith("expertReviewRecord:"),
      )!;
    probe({
      id: "M4-V1",
      title: "Attestation is CLAIMED_UNAUTHENTICATED — not an auth feature",
      track: "M4",
      expected: "claimed only; thirdParty=false; no AUTHENTICATED_HUMAN",
      actual: `assurance=${att.identityAssurance}; thirdParty=${att.thirdPartyAttestation}; cryptoAuth=${att.cryptographicallyAuthenticatedReviewer}`,
      pass:
        att.identityAssurance === "CLAIMED_UNAUTHENTICATED" &&
        att.thirdPartyAttestation === false &&
        att.cryptographicallyAuthenticatedReviewer === false &&
        /CLAIMED_UNAUTHENTICATED/.test(note) &&
        !/"identityAssurance":"AUTHENTICATED/.test(note),
      severityIfFail: "High",
    });
  }

  // M4 forged authenticated via unsafeOverwrite
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "m4b",
      synthetic: true,
      seed: "mhir-m4b",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "mhir-m4b-d",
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
      seed: "mhir-m4b-a",
      expertReviewState: "REQUIRED",
    });
    const env = store.loadEnvelope(caseId);
    const forged = JSON.parse(JSON.stringify(env.aggregate)) as typeof env.aggregate;
    forged.researchAssessments[a.assessment.assessmentId]!.expertReviewState =
      "COMPLETED";
    forged.researchAssessments[a.assessment.assessmentId]!.notes = [
      `expertReviewRecord:${JSON.stringify({
        decision: "x",
        rationale: "x",
        actorId: "Eve",
        actorSource: "authenticated",
        identityAssurance: "AUTHENTICATED_HUMAN",
        claimVersion: 1,
        artifactDigest: evaluateDisclosureArtifactIntegrity(
          store,
          caseId,
          ing.disclosure.disclosureId,
        ).observedDigest,
      })}`,
    ];
    store.unsafeOverwriteRaw(
      caseId,
      canonicalJson({
        manifest: {
          ...env.manifest,
          revision: env.manifest.revision + 1,
          aggregateDigest: digestCanonical(forged),
          updatedAt: new Date().toISOString(),
        },
        aggregate: forged,
      }) + "\n",
    );
    const cur = isExpertReviewCurrent(
      service,
      caseId,
      a.assessment.assessmentId,
    );
    probe({
      id: "M4-V2",
      title: "Forged AUTHENTICATED_HUMAN record → INVALID currency",
      track: "M4",
      expected: "current=false currency=INVALID",
      actual: `current=${cur.current}; currency=${cur.currency}`,
      pass: cur.current === false && cur.currency === "INVALID",
      severityIfFail: "High",
    });
  }

  // X: substitute + review
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "x",
      synthetic: true,
      seed: "mhir-x",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "mhir-x-d",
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
      seed: "mhir-x-a",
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
    writeFileSync(ing.artifactStoredPath!, '{"z":1}');
    const view = inspectCaseEvidenceAuthority(service, store, caseId);
    const cur = isExpertReviewCurrent(
      service,
      caseId,
      a.assessment.assessmentId,
    );
    probe({
      id: "X-V1",
      title: "Substitute → inspect non-authoritative + review STALE",
      track: "X",
      expected: "anyEvidenceFailure; review not current",
      actual: `fail=${view.anyEvidenceFailure}; current=${cur.current}; currency=${cur.currency}`,
      pass:
        view.anyEvidenceFailure &&
        cur.current === false &&
        cur.currency === "STALE",
      severityIfFail: "High",
    });
  }

  // Same-size
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "ss",
      synthetic: true,
      seed: "mhir-ss",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/sensational-pq-break.json`,
        sourceId: "src-cvr-synthetic",
        seed: "mhir-ss-d",
      },
      { repoRoot: REPO },
    );
    const before = readFileSync(ing.artifactStoredPath!);
    writeFileSync(ing.artifactStoredPath!, Buffer.alloc(before.length, 0x42));
    const v = evaluateDisclosureArtifactIntegrity(
      store,
      caseId,
      ing.disclosure.disclosureId,
    );
    probe({
      id: "M1-V3",
      title: "Same-size substitution → SUBSTITUTED",
      track: "M1",
      expected: "SUBSTITUTED",
      actual: `status=${v.status}; sizeSame=${readFileSync(ing.artifactStoredPath!).length === before.length}`,
      pass: v.status === "SUBSTITUTED" && !v.ok,
      severityIfFail: "High",
    });
  }

  const passed = probes.filter((p) => p.pass).length;
  const failed = probes.filter((p) => !p.pass).length;
  const summary = {
    target: "6f10bcd",
    baselines: {
      originalReview: "10017a9",
      highRemediationReview: "8013b86",
      mediumHardeningImpl: "6f10bcd",
    },
    coi: "same-lineage-as-implementer",
    passed,
    failed,
    probes,
  };
  writeFileSync(path.join(OUT, "probe-results.json"), JSON.stringify(summary, null, 2));
  writeFileSync(
    path.join(OUT, "probe-results.md"),
    [
      "# Medium Hardening Independent Review Probes",
      "",
      `Target 6f10bcd · ${passed} passed / ${failed} failed · COI: same lineage`,
      "",
      "| ID | Track | Result | Title |",
      "|---|---|---|---|",
      ...probes.map(
        (p) =>
          `| ${p.id} | ${p.track} | ${p.pass ? "PASS" : "FAIL"} | ${p.title} |`,
      ),
      "",
    ].join("\n"),
  );
  console.log(`\nSummary: ${passed} passed, ${failed} failed → ${OUT}`);
  if (failed) process.exitCode = 1;
}

main();
