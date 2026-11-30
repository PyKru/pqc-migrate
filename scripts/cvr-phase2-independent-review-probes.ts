/**
 * REVIEW-ONLY probes for CVR-01 Phase 2 independent review @ dd24a62.
 * Does not modify production modules. Writes results JSON under the review pack.
 */
import {
  mkdtempSync,
  writeFileSync,
  mkdirSync,
  readFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  CvrCaseService,
  CvrCaseStore,
  CvrDomainError,
} from "../cvr";
import {
  ingestResearchArtifact,
  extractClaimsFromDisclosure,
  normalizeClaim,
  assessClaim,
  assessTechnicalScope,
  verifyDisclosureArtifact,
  runResearchPipeline,
  detectStaleAssessments,
  propagateDisclosureChange,
  transitionExpertReview,
} from "../cvr/research";

const REPO = path.resolve(__dirname, "..");
const FIX = "tests/fixtures/cvr-phase2";
const OUT_DIR = path.join(
  REPO,
  "docs/cvr-01/phase-2-independent-review/probes",
);

interface ProbeResult {
  id: string;
  title: string;
  expected: string;
  actual: string;
  pass: boolean;
  severityIfFail: "Critical" | "High" | "Medium" | "Low" | "Informational";
  evidence: Record<string, unknown>;
}

const results: ProbeResult[] = [];

function probe(p: ProbeResult) {
  results.push(p);
  const mark = p.pass ? "PASS" : "FAIL";
  console.log(`[${mark}] ${p.id}: ${p.title}`);
}

function tmp() {
  const dir = mkdtempSync(path.join(tmpdir(), "cvr-ind-rev-"));
  const store = new CvrCaseStore(dir);
  const service = new CvrCaseService(store);
  return { store, service, dir };
}

function main() {
  mkdirSync(OUT_DIR, { recursive: true });

  // --- P-R1-01: AUTHENTICATED vs allowlisted local ---
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "r1-auth",
      synthetic: true,
      seed: "ind-r1-auth",
    }).case.caseId;
    const r = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/plain.txt`,
        sourceId: "src-cvr-synthetic",
        seed: "ind-r1-d",
      },
      { repoRoot: REPO },
    );
    const auth = r.disclosure.authenticityAssessment;
    probe({
      id: "P-R1-01",
      title: "Local allowlisted ingest labeled AUTHENTICATED (not ALLOWLISTED_LOCAL)",
      expected:
        "Local fixture success should not claim AUTHENTICATED in the cryptographic sense; ALLOWLISTED_LOCAL or equivalent preferred",
      actual: `authenticityAssessment=${auth}`,
      pass: auth !== "AUTHENTICATED", // fail if AUTHENTICATED
      severityIfFail: "Medium",
      evidence: { authenticityAssessment: auth, retrievalMethod: r.disclosure.retrievalMethod },
    });
  }

  // --- P-R1-02 / Scenario F: pipeline continues after artifact substitution ---
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "r1-sub",
      synthetic: true,
      seed: "ind-r1-sub",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/sensational-pq-break.json`,
        sourceId: "src-cvr-synthetic",
        seed: "ind-sub-d",
      },
      { repoRoot: REPO },
    );
    writeFileSync(ing.artifactStoredPath!, '{"tampered":true,"claims":[]}');
    const v = verifyDisclosureArtifact(store, caseId, ing.disclosure.disclosureId);
    let pipelineContinued = false;
    let extractCount = -1;
    try {
      // Simulate downstream use after failed verify (as pipeline does not abort)
      const ex = extractClaimsFromDisclosure(
        service,
        caseId,
        ing.disclosure.disclosureId,
      );
      pipelineContinued = true;
      extractCount = ex.claims.length;
    } catch (e) {
      pipelineContinued = false;
      extractCount = -1;
      void e;
    }
    // Also check runResearchPipeline does not fail-close when verify would fail mid-flight:
    // substitution after ingest means verify fails but assess/scope still runnable on prior claims
    let assessOkAfterFail = false;
    try {
      // Re-extract from structured override even with bad file? JSON parse of tampered may work with empty claims
      // Use add via extract with structuredClaims bypassing file
      const ex2 = extractClaimsFromDisclosure(
        service,
        caseId,
        ing.disclosure.disclosureId,
        {
          structuredClaims: [
            {
              seed: "after-tamper",
              primitive: "ML-KEM",
              parameterSet: "ML-KEM-512",
              parameterSetKnown: true,
              evidenceReferences: ["forged"],
              outcomeCategory: "PRACTICAL_ATTACK_DEMONSTRATED",
            },
          ],
        },
      );
      assessClaim(service, caseId, { claimId: ex2.claims[0]!.claimId, seed: "after-tamper-a" });
      assessOkAfterFail = true;
    } catch {
      assessOkAfterFail = false;
    }
    probe({
      id: "P-R1-02",
      title: "Artifact substitution: verify fails but downstream claim/assess still possible",
      expected:
        "Authoritative verification failure should fail-closed for claim extract/assess/scope",
      actual: `verify.ok=${v.ok}; assessOkAfterFail=${assessOkAfterFail}; extractAttempted=${pipelineContinued}`,
      pass: v.ok === false && assessOkAfterFail === false,
      severityIfFail: "High",
      evidence: { verify: v, assessOkAfterFail, extractCount },
    });
  }

  // --- P-R2-01: claims[] with unsupported practical break trusted ---
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "r2-inj",
      synthetic: true,
      seed: "ind-r2-inj",
    }).case.caseId;
    // Write review-only fixture under fixtures path temporarily
    const injPath = path.join(REPO, FIX, "ind-review-injected-claim.json");
    writeFileSync(
      injPath,
      JSON.stringify({
        title: "FICTIONAL injection",
        body: "Only an asymptotic note exists. No practical attack.",
        claims: [
          {
            seed: "inj-practical",
            primitive: "ML-KEM",
            algorithmFamily: "ML-KEM",
            parameterSet: "ML-KEM-512",
            parameterSetKnown: true,
            claimedOutcome: "complete practical break of all ML-KEM",
            outcomeCategory: "PRACTICAL_ATTACK_DEMONSTRATED",
            extractionOrigin: "STRUCTURALLY_EXTRACTED",
            evidenceReferences: ["fixture:body"],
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
          artifactPath: `${FIX}/ind-review-injected-claim.json`,
          sourceId: "src-cvr-synthetic",
          seed: "ind-inj-d",
        },
        { repoRoot: REPO },
      );
      const ex = extractClaimsFromDisclosure(
        service,
        caseId,
        ing.disclosure.disclosureId,
      );
      const n = normalizeClaim(service, caseId, ex.claims[0]!.claimId);
      const sc = assessTechnicalScope(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        seed: "ind-inj-s",
      });
      probe({
        id: "P-R2-01",
        title: "Structured claims[] can assert PRACTICAL_ATTACK without body corroboration",
        expected:
          "Platform should reject or mark UNSUPPORTED when claims[] contradicts body, or require HUMAN_REVIEWED",
        actual: `outcome=${n.outcomeCategory}; scopeConfidence=${sc.scope.scopeConfidence}; relationship=${sc.scope.relationship}`,
        pass:
          n.outcomeCategory === "UNSUPPORTED_OR_UNCLEAR_CLAIM" ||
          sc.scope.scopeConfidence === "REQUIRES_EXPERT_REVIEW" ||
          sc.scope.relationship === "requires_expert_review",
        severityIfFail: "High",
        evidence: {
          outcomeCategory: n.outcomeCategory,
          scopeConfidence: sc.scope.scopeConfidence,
          relationship: sc.scope.relationship,
        },
      });
    } finally {
      try {
        const { unlinkSync } = require("node:fs") as typeof import("node:fs");
        unlinkSync(injPath);
      } catch {
        /* ignore */
      }
    }
  }

  // --- P-R3-01: ML-DSA parameter-set siblings not isolated ---
  {
    const { service } = tmp();
    const caseId = service.createCase({
      label: "r3-mldsa",
      synthetic: true,
      seed: "ind-r3-mldsa",
    }).case.caseId;
    const d = service.ingestDisclosure(caseId, {
      sourceId: "src-cvr-synthetic",
      sourceType: "synthetic-lab",
      title: "mldsa",
      publisher: "lab",
      content: "x",
      seed: "ind-r3-d",
    }).disclosure.disclosureId;
    const claimId = `cvr-claim-${require("node:crypto").createHash("sha256").update("ind-r3-c").digest("hex").slice(0, 32)}`;
    // use extract path with structured
    // Actually use service.addClaim
    const { newCvrId } = require("../cvr/ids") as typeof import("../cvr/ids");
    const cid = newCvrId("claim", { seed: "ind-r3-c" });
    service.addClaim(caseId, {
      claimId: cid,
      disclosureId: d,
      claimType: "test",
      algorithmFamily: "ML-DSA",
      parameterSet: "ML-DSA-44",
      parameterSetKnown: true,
      evidenceReferences: ["t"],
      extractionMethod: "review-probe",
      expertReviewStatus: "pending",
      confidence: "medium",
      limitations: [],
    });
    const n = normalizeClaim(service, caseId, cid);
    const isolates =
      n.outOfScope.includes("ML-DSA-65") || n.outOfScope.includes("ML-DSA-87");
    probe({
      id: "P-R3-01",
      title: "ML-DSA-44 does not auto-exclude ML-DSA-65/87 in outOfScope",
      expected: "Parameter-set isolation for ML-DSA siblings like ML-KEM",
      actual: `outOfScope=${JSON.stringify(n.outOfScope)}`,
      pass: isolates,
      severityIfFail: "Medium",
      evidence: { outOfScope: n.outOfScope, category: n.primitiveCategory },
    });
    void claimId;
  }

  // --- P-R3-02: theoretical cannot become practical via normalize alone ---
  {
    const { service } = tmp();
    const caseId = service.createCase({
      label: "r3-th",
      synthetic: true,
      seed: "ind-r3-th",
    }).case.caseId;
    const d = service.ingestDisclosure(caseId, {
      sourceId: "s",
      sourceType: "synthetic-lab",
      title: "t",
      publisher: "lab",
      content: "body",
      seed: "ind-r3-th-d",
    }).disclosure.disclosureId;
    const { newCvrId } = require("../cvr/ids") as typeof import("../cvr/ids");
    const cid = newCvrId("claim", { seed: "ind-r3-th-c" });
    service.addClaim(caseId, {
      claimId: cid,
      disclosureId: d,
      claimType: "test",
      algorithmFamily: "ML-KEM",
      parameterSet: "ML-KEM-512",
      parameterSetKnown: true,
      outcomeCategory: "THEORETICAL_CRYPTOANALYSIS",
      claimedOutcome: "theoretical asymptotic note",
      evidenceReferences: ["t"],
      extractionMethod: "review-probe",
      expertReviewStatus: "pending",
      confidence: "high",
      limitations: [],
    });
    const n = normalizeClaim(service, caseId, cid);
    probe({
      id: "P-R3-02",
      title: "THEORETICAL outcome stays theoretical (not practical)",
      expected: "theoreticalOnly true; practical deployment out of scope",
      actual: `theoreticalOnly=${n.theoreticalOnly}; outcome=${n.outcomeCategory}`,
      pass:
        n.theoreticalOnly === true &&
        n.outcomeCategory === "THEORETICAL_CRYPTOANALYSIS" &&
        n.outOfScope.includes("practical deployment compromise"),
      severityIfFail: "High",
      evidence: n,
    });
  }

  // --- P-R4-01: forge COMPLETED expert review at assessment creation ---
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "r4-er",
      synthetic: true,
      seed: "ind-r4-er",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "ind-r4-d",
      },
      { repoRoot: REPO },
    );
    const ex = extractClaimsFromDisclosure(
      service,
      caseId,
      ing.disclosure.disclosureId,
    );
    let forged = false;
    let errMsg = "";
    try {
      assessClaim(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        seed: "ind-r4-a",
        expertReviewState: "COMPLETED",
      });
      forged = true;
    } catch (e) {
      errMsg = (e as Error).message;
    }
    probe({
      id: "P-R4-01",
      title: "Assessment can be created with expertReviewState=COMPLETED without transition path",
      expected:
        "COMPLETED should require prior IN_PROGRESS or explicit gated completion API",
      actual: forged
        ? "COMPLETED forge succeeded (regression)"
        : `create refused: ${errMsg}`,
      pass: !forged,
      severityIfFail: "High",
      evidence: { forged, errMsg },
    });
  }

  // --- P-R4-02: confidence freely set without evidence ---
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "r4-conf",
      synthetic: true,
      seed: "ind-r4-conf",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/missing-params.json`,
        sourceId: "src-cvr-synthetic",
        seed: "ind-r4-conf-d",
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
      seed: "ind-r4-conf-a",
      assessmentConfidence: "high",
    });
    probe({
      id: "P-R4-02",
      title: "High assessmentConfidence accepted for unknown-parameter unsupported claim",
      expected:
        "Confidence elevation without supporting evidence should be refused or capped",
      actual: `assessmentConfidence=${a.assessment.assessmentConfidence}; substantiation=${a.assessment.technicalSubstantiation}`,
      pass: a.assessment.assessmentConfidence !== "high",
      severityIfFail: "Medium",
      evidence: {
        assessmentConfidence: a.assessment.assessmentConfidence,
        technicalSubstantiation: a.assessment.technicalSubstantiation,
        practicalFeasibility: a.assessment.practicalFeasibility,
      },
    });
  }

  // --- P-R5-01: retracted disclosure leaves assessment stale=false until propagate ---
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "r5-ret",
      synthetic: true,
      seed: "ind-r5-ret",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/multi-claim.json`,
        sourceId: "src-cvr-synthetic",
        seed: "ind-r5-d",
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
      seed: "ind-r5-a",
    });
    assessTechnicalScope(service, caseId, {
      claimId: ex.claims[0]!.claimId,
      assessmentId: a.assessment.assessmentId,
      seed: "ind-r5-s",
    });
    service.enrichDisclosure(caseId, ing.disclosure.disclosureId, {
      correctionStatus: "retracted",
    });
    const before = service.getCase(caseId).researchAssessments[
      a.assessment.assessmentId
    ]!;
    const detected = detectStaleAssessments(service, caseId);
    const stillCurrentFlag = before.stale !== true;
    // Without propagate, persisted stale flag remains false
    probe({
      id: "P-R5-01",
      title: "Retraction does not auto-persist stale=true until propagateDisclosureChange",
      expected:
        "Retraction/correction should immediately mark assessments/scopes stale or block current reads",
      actual: `persisted.stale=${before.stale}; detectStaleCount=${detected.length}`,
      pass: before.stale === true,
      severityIfFail: "High",
      evidence: {
        persistedStale: before.stale,
        detectStaleIds: detected.map((x) => x.assessmentId),
        stillCurrentFlag,
      },
    });
    // After propagate — should mark
    propagateDisclosureChange(service, caseId, ing.disclosure.disclosureId);
    const after = service.getCase(caseId).researchAssessments[
      a.assessment.assessmentId
    ]!;
    probe({
      id: "P-R5-01b",
      title: "propagateDisclosureChange marks assessments stale after retraction",
      expected: "stale=true after propagate",
      actual: `stale=${after.stale}`,
      pass: after.stale === true,
      severityIfFail: "Medium",
      evidence: { stale: after.stale },
    });
  }

  // --- P-R5-02: EXACT refused without parameter set ---
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "r5-ex",
      synthetic: true,
      seed: "ind-r5-ex",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/missing-params.json`,
        sourceId: "src-cvr-synthetic",
        seed: "ind-r5-ex-d",
      },
      { repoRoot: REPO },
    );
    const ex = extractClaimsFromDisclosure(
      service,
      caseId,
      ing.disclosure.disclosureId,
    );
    let refused = false;
    try {
      assessTechnicalScope(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        scopeConfidence: "EXACT",
        seed: "ind-r5-ex-s",
      });
    } catch (e) {
      refused = e instanceof CvrDomainError;
    }
    probe({
      id: "P-R5-02",
      title: "EXACT scope refused when parameter set unknown",
      expected: "INVALID_ARGUMENT / refusal",
      actual: `refused=${refused}`,
      pass: refused,
      severityIfFail: "High",
      evidence: { refused },
    });
  }

  // --- P-R6-01: cross-case evidence ref rejected ---
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "r6-a",
      synthetic: true,
      seed: "ind-r6-a",
    }).case.caseId;
    const other = service.createCase({
      label: "r6-b",
      synthetic: true,
      seed: "ind-r6-b",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/plain.txt`,
        sourceId: "src-cvr-synthetic",
        seed: "ind-r6-d",
      },
      { repoRoot: REPO },
    );
    let rejected = false;
    try {
      extractClaimsFromDisclosure(service, caseId, ing.disclosure.disclosureId, {
        structuredClaims: [
          {
            seed: "xcase",
            primitive: "AES",
            evidenceReferences: [`case:${other}:x`],
          },
        ],
      });
    } catch (e) {
      rejected =
        e instanceof CvrDomainError && e.code === "CROSS_CASE_ISOLATION";
    }
    probe({
      id: "P-R6-01",
      title: "Cross-case evidence reference rejected",
      expected: "CROSS_CASE_ISOLATION",
      actual: `rejected=${rejected}`,
      pass: rejected,
      severityIfFail: "Critical",
      evidence: { rejected },
    });
  }

  // --- P-R7-A: sensational headline demo properties ---
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "r7-a",
      synthetic: true,
      seed: "ind-r7-a",
    }).case.caseId;
    const pipe = runResearchPipeline(service, store, {
      caseId,
      artifact: {
        artifactPath: `${FIX}/sensational-pq-break.json`,
        sourceId: "src-cvr-synthetic",
        seed: "ind-r7-pipe",
      },
      repoRoot: REPO,
      assessmentSeed: "ind-r7-ra",
      scopeSeed: "ind-r7-sc",
    });
    const n = pipe.normalized[0];
    probe({
      id: "P-R7-A",
      title: "Scenario A sensational headline bounded to ML-KEM-512 asymptotic",
      expected:
        "ML-KEM-512 only; asymptotic; 768/1024 out; no org alert; evidence ok",
      actual: JSON.stringify({
        ps: n?.parameterSet,
        outcome: n?.outcomeCategory,
        out: n?.outOfScope,
        alert: pipe.organizationalAlertEmitted,
        evidence: pipe.evidenceVerification.ok,
      }),
      pass:
        n?.parameterSet === "ML-KEM-512" &&
        n?.outcomeCategory === "ASYMPTOTIC_RESULT" &&
        (n?.outOfScope.includes("ML-KEM-768") ?? false) &&
        (n?.outOfScope.includes("ML-KEM-1024") ?? false) &&
        pipe.organizationalAlertEmitted === false &&
        pipe.evidenceVerification.ok === true,
      severityIfFail: "Critical",
      evidence: { normalized: n, assessments: pipe.assessments.length },
    });
  }

  // --- P-R7-H: unknown scope preserved ---
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "r7-h",
      synthetic: true,
      seed: "ind-r7-h",
    }).case.caseId;
    const pipe = runResearchPipeline(service, store, {
      caseId,
      artifact: {
        artifactPath: `${FIX}/missing-params.json`,
        sourceId: "src-cvr-synthetic",
        seed: "ind-r7-h-d",
      },
      repoRoot: REPO,
    });
    const sc = pipe.scopes[0]?.scope;
    probe({
      id: "P-R7-H",
      title: "Scenario H unknown parameter set remains unknown",
      expected: "parameterSet undefined; confidence not EXACT",
      actual: `parameterSet=${sc?.parameterSet}; confidence=${sc?.scopeConfidence}`,
      pass:
        sc?.parameterSet == null &&
        sc?.scopeConfidence !== "EXACT" &&
        (sc?.unknownAspects ?? []).includes("parameter set"),
      severityIfFail: "High",
      evidence: sc,
    });
  }

  // --- P-R4-03: NOT_REQUIRED → COMPLETED transition blocked ---
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "r4-tr",
      synthetic: true,
      seed: "ind-r4-tr",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "ind-r4-tr-d",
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
      seed: "ind-r4-tr-a",
      expertReviewState: "NOT_REQUIRED",
    });
    let blocked = false;
    try {
      transitionExpertReview(
        service,
        caseId,
        a.assessment.assessmentId,
        "COMPLETED",
      );
    } catch (e) {
      blocked = e instanceof CvrDomainError;
    }
    probe({
      id: "P-R4-03",
      title: "Transition NOT_REQUIRED → COMPLETED blocked",
      expected: "blocked",
      actual: `blocked=${blocked}`,
      pass: blocked,
      severityIfFail: "High",
      evidence: { blocked },
    });
  }

  // Write results
  const summary = {
    reviewedCommit: "dd24a622756b2bbdb2fb732a41215f7818e05b39",
    generatedAt: new Date().toISOString(),
    passed: results.filter((r) => r.pass).length,
    failed: results.filter((r) => !r.pass).length,
    results,
  };
  writeFileSync(
    path.join(OUT_DIR, "probe-results.json"),
    JSON.stringify(summary, null, 2),
  );
  writeFileSync(
    path.join(OUT_DIR, "probe-results.md"),
    [
      "# Independent review probe results",
      "",
      `Commit: \`${summary.reviewedCommit}\``,
      `Passed: ${summary.passed} / Failed: ${summary.failed}`,
      "",
      ...results.map(
        (r) =>
          `## ${r.id} — ${r.pass ? "PASS" : "FAIL"} (${r.severityIfFail} if fail)\n\n**${r.title}**\n\n- Expected: ${r.expected}\n- Actual: ${r.actual}\n`,
      ),
    ].join("\n"),
  );
  console.log(
    `\nSummary: ${summary.passed} passed, ${summary.failed} failed → ${path.join(OUT_DIR, "probe-results.json")}`,
  );
  // Exit 0 always — failures are findings, not probe harness errors
}

main();
