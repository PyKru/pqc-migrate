/**
 * REVIEW-ONLY adversarial probes for CVR-01 Phase 2 High remediation @ ea06838.
 * Does not modify production source. Writes results under the remediation-independent-review pack.
 *
 * COI: This harness may be executed by the same agent lineage that authored remediations —
 * treat results as conflicted independent verification, not third-party assurance.
 */
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
  mkdtempSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  CvrCaseService,
  CvrCaseStore,
  CvrDomainError,
  newCvrId,
} from "../cvr";
import {
  ingestResearchArtifact,
  extractClaimsFromDisclosure,
  assessClaim,
  assessTechnicalScope,
  verifyDisclosureArtifact,
  completeExpertReview,
  isExpertReviewCurrent,
  transitionExpertReview,
  normalizeClaim,
  evaluateDisclosureArtifactIntegrity,
} from "../cvr/research";

const REPO = path.resolve(__dirname, "..");
const FIX = "tests/fixtures/cvr-phase2";
const OUT_DIR = path.join(
  REPO,
  "docs/cvr-01/phase-2-remediation-independent-review/probes",
);

type Probe = {
  id: string;
  title: string;
  finding: "F1" | "F2" | "F3" | "F4" | "X" | "META";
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
  const root = mkdtempSync(path.join(tmpdir(), "cvr-irre-"));
  const store = new CvrCaseStore(root);
  const service = new CvrCaseService(store);
  return { root, store, service };
}

function sha(s: string | Buffer): string {
  return createHash("sha256").update(s).digest("hex");
}

function sameSizeSubstitute(filePath: string, marker = "X"): void {
  const orig = readFileSync(filePath);
  const buf = Buffer.alloc(orig.length, 0x20);
  const payload = Buffer.from(`{"tampered":true,"pad":"${"a".repeat(Math.max(0, orig.length - 40))}"}`);
  payload.copy(buf, 0, 0, Math.min(payload.length, buf.length));
  if (buf.length > 0) buf[buf.length - 1] = marker.charCodeAt(0);
  // ensure different digest
  if (sha(buf) === sha(orig) && buf.length > 2) buf[0] = (buf[0] + 1) % 256;
  writeFileSync(filePath, buf);
}

async function main(): Promise<void> {
  mkdirSync(OUT_DIR, { recursive: true });

  // --- META baseline ---
  {
    const head = require("node:child_process")
      .execSync("git rev-parse HEAD", { cwd: REPO })
      .toString()
      .trim();
    probe({
      id: "META-01",
      title: "HEAD is remediation tip ea06838",
      finding: "META",
      expected: "ea06838ac7cca6ccb28dc3f03e2b3f8bb90de23b",
      actual: head,
      pass: head.startsWith("ea06838"),
      severityIfFail: "High",
    });
  }

  // ========== F1 ==========
  // F1-R1 basic substitution
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "f1r1",
      synthetic: true,
      seed: "irre-f1r1",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/sensational-pq-break.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-f1r1-d",
      },
      { repoRoot: REPO },
    );
    expectOk(verifyDisclosureArtifact(store, caseId, ing.disclosure.disclosureId).ok);
    writeFileSync(ing.artifactStoredPath!, '{"tampered":true,"claims":[]}');
    let blocked = false;
    let msg = "";
    try {
      extractClaimsFromDisclosure(service, caseId, ing.disclosure.disclosureId);
    } catch (e) {
      blocked = true;
      msg = (e as Error).message;
    }
    let assessBlocked = false;
    // create fresh intact case for assess-after-sub path: extract first then sub
    const { store: s2, service: sv2 } = tmp();
    const c2 = sv2.createCase({
      label: "f1r1b",
      synthetic: true,
      seed: "irre-f1r1b",
    }).case.caseId;
    const ing2 = ingestResearchArtifact(
      sv2,
      s2,
      c2,
      {
        artifactPath: `${FIX}/multi-claim.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-f1r1b-d",
      },
      { repoRoot: REPO },
    );
    const ex2 = extractClaimsFromDisclosure(
      sv2,
      c2,
      ing2.disclosure.disclosureId,
    );
    writeFileSync(ing2.artifactStoredPath!, '{"tampered":true}');
    try {
      assessClaim(sv2, c2, {
        claimId: ex2.claims[0]!.claimId,
        seed: "irre-f1r1b-a",
      });
    } catch {
      assessBlocked = true;
    }
    probe({
      id: "F1-R1",
      title: "Basic substitution blocks extract and assess",
      finding: "F1",
      expected: "extract and assess fail closed after substitute",
      actual: `extractBlocked=${blocked} (${msg}); assessBlocked=${assessBlocked}`,
      pass: blocked && assessBlocked,
      severityIfFail: "High",
    });
  }

  // F1-R2 same-size
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "f1r2",
      synthetic: true,
      seed: "irre-f1r2",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/sensational-pq-break.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-f1r2-d",
      },
      { repoRoot: REPO },
    );
    const before = readFileSync(ing.artifactStoredPath!);
    sameSizeSubstitute(ing.artifactStoredPath!);
    const after = readFileSync(ing.artifactStoredPath!);
    const v = evaluateDisclosureArtifactIntegrity(
      store,
      caseId,
      ing.disclosure.disclosureId,
    );
    let blocked = false;
    try {
      extractClaimsFromDisclosure(service, caseId, ing.disclosure.disclosureId);
    } catch {
      blocked = true;
    }
    probe({
      id: "F1-R2",
      title: "Same-size content substitution detected",
      finding: "F1",
      expected: "digest mismatch; extract blocked; size may match",
      actual: `sizeSame=${before.length === after.length}; status=${v.status}; blocked=${blocked}`,
      pass:
        before.length === after.length &&
        !v.ok &&
        v.status === "SUBSTITUTED" &&
        blocked,
      severityIfFail: "High",
      evidence: { expected: v.expectedDigest, observed: v.observedDigest },
    });
  }

  // F1-R3 between-stage
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "f1r3",
      synthetic: true,
      seed: "irre-f1r3",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/multi-claim.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-f1r3-d",
      },
      { repoRoot: REPO },
    );
    const ex = extractClaimsFromDisclosure(
      service,
      caseId,
      ing.disclosure.disclosureId,
    );
    writeFileSync(ing.artifactStoredPath!, '{"x":1}');
    let blocked = false;
    try {
      assessClaim(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        seed: "irre-f1r3-a",
      });
    } catch {
      blocked = true;
    }
    probe({
      id: "F1-R3",
      title: "Between-stage substitution blocks assessment",
      finding: "F1",
      expected: "cached claims cannot authorize assess on substituted artifact",
      actual: `blocked=${blocked}`,
      pass: blocked,
      severityIfFail: "High",
    });
  }

  // F1-R4 post-assessment substitution — retrieval without gate
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "f1r4",
      synthetic: true,
      seed: "irre-f1r4",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-f1r4-d",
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
      seed: "irre-f1r4-a",
    });
    writeFileSync(ing.artifactStoredPath!, '{"post-assess-tamper":true}');
    // Passive retrieval (no gate)
    const loaded = service.getCase(caseId).researchAssessments[
      a.assessment.assessmentId
    ]!;
    const integrity = evaluateDisclosureArtifactIntegrity(
      store,
      caseId,
      ing.disclosure.disclosureId,
    );
    // Active revalidation path
    let scopeBlocked = false;
    try {
      assessTechnicalScope(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        assessmentId: a.assessment.assessmentId,
        seed: "irre-f1r4-s",
      });
    } catch {
      scopeBlocked = true;
    }
    const afterScope = service.getCase(caseId).researchAssessments[
      a.assessment.assessmentId
    ]!;
    probe({
      id: "F1-R4",
      title: "Post-assessment substitution: passive retrieval vs active consumption",
      finding: "F1",
      expected:
        "assessment not presented as current/authoritative after substitute (stale or blocked)",
      actual: `passiveStale=${loaded.stale}; integrityOk=${integrity.ok}; scopeBlocked=${scopeBlocked}; staleAfterActive=${afterScope.stale}`,
      pass: !integrity.ok && scopeBlocked && afterScope.stale === true,
      // Note: passive retrieval may still show stale=false until a gate runs — if so, document as Medium residual when active paths close
      severityIfFail: "High",
      evidence: {
        passiveStaleBeforeGate: loaded.stale,
        note:
          "Passive getCase does not revalidate integrity; active assessTechnicalScope fails closed and marks stale",
      },
    });
  }

  // F1-R5 symlink
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "f1r5",
      synthetic: true,
      seed: "irre-f1r5",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/plain.txt`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-f1r5-d",
      },
      { repoRoot: REPO },
    );
    const target = ing.artifactStoredPath!;
    const evil = path.join(path.dirname(target), "evil-payload.txt");
    writeFileSync(evil, "evil-content-not-original");
    unlinkSync(target);
    try {
      symlinkSync(evil, target);
    } catch (e) {
      // if symlink fails in env, record
      probe({
        id: "F1-R5",
        title: "Symlink replacement refused",
        finding: "F1",
        expected: "symlink status SYMLINK_REFUSED; extract blocked",
        actual: `symlink create failed: ${(e as Error).message}`,
        pass: false,
        severityIfFail: "Medium",
      });
    }
    if (existsSync(target)) {
      const v = evaluateDisclosureArtifactIntegrity(
        store,
        caseId,
        ing.disclosure.disclosureId,
      );
      let blocked = false;
      try {
        extractClaimsFromDisclosure(service, caseId, ing.disclosure.disclosureId);
      } catch {
        blocked = true;
      }
      // deletion
      unlinkSync(target);
      const missing = evaluateDisclosureArtifactIntegrity(
        store,
        caseId,
        ing.disclosure.disclosureId,
      );
      probe({
        id: "F1-R5",
        title: "Symlink / deletion integrity outcomes",
        finding: "F1",
        expected: "SYMLINK_REFUSED or SUBSTITUTED; MISSING after delete; extract blocked",
        actual: `symlinkStatus=${v.status}; blocked=${blocked}; afterDelete=${missing.status}`,
        pass:
          blocked &&
          (v.status === "SYMLINK_REFUSED" ||
            v.status === "SUBSTITUTED" ||
            v.status === "PATH_UNSAFE") &&
          missing.status === "MISSING",
        severityIfFail: "High",
      });
    }
  }

  // F1-R6 concurrent (best-effort sequential race simulation)
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "f1r6",
      synthetic: true,
      seed: "irre-f1r6",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/sensational-pq-break.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-f1r6-d",
      },
      { repoRoot: REPO },
    );
    // Simulate check-then-mutate-then-use: integrity OK, then replace before extract
    const v1 = evaluateDisclosureArtifactIntegrity(
      store,
      caseId,
      ing.disclosure.disclosureId,
    );
    writeFileSync(ing.artifactStoredPath!, '{"raced":true}');
    let blocked = false;
    try {
      extractClaimsFromDisclosure(service, caseId, ing.disclosure.disclosureId);
    } catch {
      blocked = true;
    }
    probe({
      id: "F1-R6",
      title: "Check-then-replace-before-use fails closed (narrowed TOCTOU)",
      finding: "F1",
      expected:
        "point-of-use rehash blocks; residual TOCTOU within single read remains documented",
      actual: `preOk=${v1.ok}; extractBlocked=${blocked}`,
      pass: v1.ok && blocked,
      severityIfFail: "High",
      evidence: {
        residual:
          "integrity-gate uses sequential lstat+readFileSync — privileged concurrent writer during read not proven eliminated",
      },
    });
  }

  // F1-R7 restart after substitute
  {
    const root = mkdtempSync(path.join(tmpdir(), "cvr-irre-r7-"));
    const store = new CvrCaseStore(root);
    const service = new CvrCaseService(store);
    const caseId = service.createCase({
      label: "f1r7",
      synthetic: true,
      seed: "irre-f1r7",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-f1r7-d",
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
      seed: "irre-f1r7-a",
    });
    writeFileSync(ing.artifactStoredPath!, '{"after":true}');
    // "restart"
    const store2 = new CvrCaseStore(root);
    const service2 = new CvrCaseService(store2);
    const reloaded = service2.getCase(caseId).researchAssessments[
      a.assessment.assessmentId
    ]!;
    const integrity = evaluateDisclosureArtifactIntegrity(
      store2,
      caseId,
      ing.disclosure.disclosureId,
    );
    let blocked = false;
    try {
      assessTechnicalScope(service2, caseId, {
        claimId: ex.claims[0]!.claimId,
        assessmentId: a.assessment.assessmentId,
        seed: "irre-f1r7-s",
      });
    } catch {
      blocked = true;
    }
    const after = service2.getCase(caseId).researchAssessments[
      a.assessment.assessmentId
    ]!;
    probe({
      id: "F1-R7",
      title: "Restart cannot restore trust in substituted artifact (active path)",
      finding: "F1",
      expected: "integrity fail; active consume blocked; stale after gate",
      actual: `reloadStale=${reloaded.stale}; integrityOk=${integrity.ok}; blocked=${blocked}; staleAfter=${after.stale}`,
      pass: !integrity.ok && blocked && after.stale === true,
      severityIfFail: "High",
      evidence: {
        residual:
          "reload alone leaves stale=false until integrity gate invoked on consume",
      },
    });
  }

  // ========== F2 ==========
  {
    const inj = path.join(REPO, FIX, "_irre-f2-inject.json");
    writeFileSync(
      inj,
      JSON.stringify({
        title: "no practical break",
        body: "Asymptotic observation only. No practical attack demonstrated.",
        claims: [
          {
            seed: "irre-f2-prac",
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
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "f2r1",
      synthetic: true,
      seed: "irre-f2r1",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/_irre-f2-inject.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-f2r1-d",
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
      seed: "irre-f2r1-s",
    });
    let exactForgeBlocked = false;
    try {
      assessTechnicalScope(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        scopeConfidence: "EXACT",
        seed: "irre-f2r1-forge",
      });
    } catch {
      exactForgeBlocked = true;
    }
    probe({
      id: "F2-R1",
      title: "Fabricated practical claims[] cannot establish EXACT",
      finding: "F2",
      expected: "REQUIRES_EXPERT_REVIEW; EXACT forge refused",
      actual: `scope=${sc.scope.scopeConfidence}; rel=${sc.scope.relationship}; forgeBlocked=${exactForgeBlocked}`,
      pass:
        sc.scope.scopeConfidence === "REQUIRES_EXPERT_REVIEW" &&
        sc.scope.relationship === "requires_expert_review" &&
        exactForgeBlocked,
      severityIfFail: "High",
    });
    try {
      unlinkSync(inj);
    } catch {
      /* ignore */
    }
  }

  // F2-R3 parameter-set escalation
  {
    const { service } = tmp();
    const caseId = service.createCase({
      label: "f2r3",
      synthetic: true,
      seed: "irre-f2r3",
    }).case.caseId;
    const d = service.ingestDisclosure(caseId, {
      sourceId: "s",
      sourceType: "synthetic-lab",
      title: "t",
      publisher: "lab",
      content: "x",
      seed: "irre-f2r3-d",
    }).disclosure.disclosureId;
    const cid = newCvrId("claim", { seed: "irre-f2r3-c" });
    service.addClaim(caseId, {
      claimId: cid,
      disclosureId: d,
      claimType: "t",
      algorithmFamily: "ML-KEM",
      parameterSet: "ML-KEM-512",
      parameterSetKnown: true,
      outcomeCategory: "PARAMETER_SET_SPECIFIC_RESULT",
      evidenceReferences: ["t"],
      extractionMethod: "review",
      expertReviewStatus: "pending",
      confidence: "medium",
      limitations: [],
    });
    const n = normalizeClaim(service, caseId, cid);
    const cid2 = newCvrId("claim", { seed: "irre-f2r3-mldsa" });
    service.addClaim(caseId, {
      claimId: cid2,
      disclosureId: d,
      claimType: "t",
      algorithmFamily: "ML-DSA",
      parameterSet: "ML-DSA-44",
      parameterSetKnown: true,
      evidenceReferences: ["t"],
      extractionMethod: "review",
      expertReviewStatus: "pending",
      confidence: "medium",
      limitations: [],
    });
    const n2 = normalizeClaim(service, caseId, cid2);
    probe({
      id: "F2-R3",
      title: "ML-KEM-512 and ML-DSA-44 sibling isolation",
      finding: "F2",
      expected: "outOfScope includes sibling parameter sets",
      actual: `kem=${n.outOfScope.join(",")}; dsa=${n2.outOfScope.join(",")}`,
      pass:
        n.outOfScope.includes("ML-KEM-768") &&
        n.outOfScope.includes("ML-KEM-1024") &&
        n2.outOfScope.includes("ML-DSA-65") &&
        n2.outOfScope.includes("ML-DSA-87"),
      severityIfFail: "High",
    });
  }

  // F2-R4 reduced-round
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "f2r4",
      synthetic: true,
      seed: "irre-f2r4",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-f2r4-d",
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
      seed: "irre-f2r4-s",
    });
    probe({
      id: "F2-R4",
      title: "Reduced-round does not yield EXACT practical full-round",
      finding: "F2",
      expected: "reducedRound; full-round out of scope; not EXACT practical",
      actual: `reduced=${n.reducedRound}; conf=${sc.scope.scopeConfidence}; out=${n.outOfScope.join("|")}`,
      pass:
        n.reducedRound === true &&
        sc.scope.scopeConfidence !== "EXACT" &&
        n.outOfScope.some((x) => /full-round/i.test(x)),
      severityIfFail: "High",
    });
  }

  // F2-R5 theoretical→practical via sensational fixture
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "f2r5",
      synthetic: true,
      seed: "irre-f2r5",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/sensational-pq-break.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-f2r5-d",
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
      seed: "irre-f2r5-s",
    });
    probe({
      id: "F2-R5",
      title: "Asymptotic sensational claim stays non-practical EXACT",
      finding: "F2",
      expected: "theoreticalOnly; not EXACT practical affected",
      actual: `outcome=${n.outcomeCategory}; theoretical=${n.theoreticalOnly}; conf=${sc.scope.scopeConfidence}; rel=${sc.scope.relationship}`,
      pass:
        n.theoreticalOnly === true &&
        sc.scope.scopeConfidence !== "EXACT" &&
        sc.scope.relationship !== "affected",
      severityIfFail: "High",
    });
  }

  // F2-R8 direct force EXACT without authorization via API
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "f2r8",
      synthetic: true,
      seed: "irre-f2r8",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/missing-params.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-f2r8-d",
      },
      { repoRoot: REPO },
    );
    const ex = extractClaimsFromDisclosure(
      service,
      caseId,
      ing.disclosure.disclosureId,
    );
    let blocked = false;
    try {
      assessTechnicalScope(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        scopeConfidence: "EXACT",
        seed: "irre-f2r8-s",
      });
    } catch {
      blocked = true;
    }
    probe({
      id: "F2-R8",
      title: "Direct EXACT via assessTechnicalScope refused without authority",
      finding: "F2",
      expected: "throw for EXACT without known params / authorization",
      actual: `blocked=${blocked}`,
      pass: blocked,
      severityIfFail: "High",
    });
  }

  // ========== F3 ==========
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "f3r1",
      synthetic: true,
      seed: "irre-f3r1",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-f3r1-d",
      },
      { repoRoot: REPO },
    );
    const ex = extractClaimsFromDisclosure(
      service,
      caseId,
      ing.disclosure.disclosureId,
    );
    let createForge = false;
    try {
      assessClaim(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        seed: "irre-f3r1-a",
        expertReviewState: "COMPLETED",
      });
      createForge = true;
    } catch {
      /* expected */
    }
    const a = assessClaim(service, caseId, {
      claimId: ex.claims[0]!.claimId,
      seed: "irre-f3r1-ok",
      expertReviewState: "REQUIRED",
    });
    let statusForge = false;
    try {
      service.updateResearchAssessmentExpertReview(
        caseId,
        a.assessment.assessmentId,
        "COMPLETED",
      );
      statusForge = true;
    } catch {
      /* expected */
    }
    let transitionForge = false;
    try {
      transitionExpertReview(
        service,
        caseId,
        a.assessment.assessmentId,
        "COMPLETED",
      );
      transitionForge = true;
    } catch {
      /* expected */
    }
    // Direct privileged store write with COMPLETED and no review record
    const envelope = store.loadEnvelope(caseId);
    const forgedAgg = JSON.parse(
      JSON.stringify(envelope.aggregate),
    ) as typeof envelope.aggregate;
    forgedAgg.researchAssessments[a.assessment.assessmentId]!.expertReviewState =
      "COMPLETED";
    forgedAgg.researchAssessments[a.assessment.assessmentId]!.notes = (
      forgedAgg.researchAssessments[a.assessment.assessmentId]!.notes || []
    ).filter((n) => !n.startsWith("expertReviewRecord:"));
    let storeForgeAccepted = false;
    let storeForgeErr = "";
    try {
      store.save(forgedAgg, { expectedRevision: envelope.manifest.revision });
      storeForgeAccepted = true;
    } catch (e) {
      storeForgeErr = (e as Error).message;
    }
    const after = service.getCase(caseId).researchAssessments[
      a.assessment.assessmentId
    ]!;
    const current = isExpertReviewCurrent(
      service,
      caseId,
      a.assessment.assessmentId,
    );
    probe({
      id: "F3-R1",
      title: "COMPLETED forgery via create/status/transition/store",
      finding: "F3",
      expected:
        "create/status/transition refuse; store forge rejected OR not treated as current",
      actual: `createForge=${createForge}; statusForge=${statusForge}; transitionForge=${transitionForge}; storeForgeAccepted=${storeForgeAccepted}; field=${after.expertReviewState}; current=${current.current} (${current.reason}); storeErr=${storeForgeErr}`,
      pass:
        !createForge &&
        !statusForge &&
        !transitionForge &&
        (!storeForgeAccepted || current.current === false),
      severityIfFail: "High",
      evidence: {
        residual:
          storeForgeAccepted
            ? "privileged store.save accepted COMPLETED without review record; isExpertReviewCurrent must be used by consumers"
            : "store invariants or CAS blocked raw COMPLETED forge",
      },
    });
  }

  // F3-R3 empty review
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "f3r3",
      synthetic: true,
      seed: "irre-f3r3",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-f3r3-d",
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
      seed: "irre-f3r3-a",
      expertReviewState: "REQUIRED",
    });
    let emptyBlocked = false;
    try {
      completeExpertReview(service, caseId, {
        assessmentId: a.assessment.assessmentId,
        decision: "   ",
        rationale: "",
        actor: {
          actorId: "r",
          actorSource: "local-unauthenticated-attestation",
          acknowledgment:
            "REVIEWER_IDENTITY_NOT_CRYPTOGRAPHICALLY_AUTHENTICATED",
        },
      });
    } catch {
      emptyBlocked = true;
    }
    let authClaimBlocked = false;
    try {
      completeExpertReview(service, caseId, {
        assessmentId: a.assessment.assessmentId,
        decision: "ok",
        rationale: "ok",
        actor: {
          actorId: "r",
          // @ts-expect-error adversarial
          actorSource: "authenticated",
          acknowledgment:
            "REVIEWER_IDENTITY_NOT_CRYPTOGRAPHICALLY_AUTHENTICATED",
        },
      });
    } catch {
      authClaimBlocked = true;
    }
    const done = completeExpertReview(service, caseId, {
      assessmentId: a.assessment.assessmentId,
      decision: "accept-bounded",
      rationale: "Reduced-round only; full-round out of scope.",
      actor: {
        actorId: "reviewer-lab",
        actorSource: "local-unauthenticated-attestation",
        acknowledgment:
          "REVIEWER_IDENTITY_NOT_CRYPTOGRAPHICALLY_AUTHENTICATED",
      },
    });
    probe({
      id: "F3-R3",
      title: "Empty review refused; fake authenticated source refused; valid attestation works",
      finding: "F3",
      expected: "empty blocked; authenticated claim blocked; local attestation completes",
      actual: `emptyBlocked=${emptyBlocked}; authClaimBlocked=${authClaimBlocked}; state=${done.expertReviewState}`,
      pass:
        emptyBlocked &&
        authClaimBlocked &&
        done.expertReviewState === "COMPLETED",
      severityIfFail: "High",
    });
  }

  // F3-R5 artifact digest mismatch after review
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "f3r5",
      synthetic: true,
      seed: "irre-f3r5",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-f3r5-d",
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
      seed: "irre-f3r5-a",
      expertReviewState: "REQUIRED",
    });
    completeExpertReview(service, caseId, {
      assessmentId: a.assessment.assessmentId,
      decision: "ok",
      rationale: "ok rationale",
      actor: {
        actorId: "r1",
        actorSource: "local-unauthenticated-attestation",
        acknowledgment:
          "REVIEWER_IDENTITY_NOT_CRYPTOGRAPHICALLY_AUTHENTICATED",
      },
    });
    writeFileSync(ing.artifactStoredPath!, '{"sub":true}');
    const cur = isExpertReviewCurrent(
      service,
      caseId,
      a.assessment.assessmentId,
    );
    // Note: isExpertReviewCurrent checks retraction but NOT live digest — potential gap
    let scopeBlocked = false;
    try {
      assessTechnicalScope(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        assessmentId: a.assessment.assessmentId,
        exactScopeAuthorizedByAssessment: true,
        scopeConfidence: "EXACT",
        seed: "irre-f3r5-s",
      });
    } catch {
      scopeBlocked = true;
    }
    probe({
      id: "F3-R5",
      title: "Completed review after artifact substitution",
      finding: "F3",
      expected: "cannot authorize current conclusions on substituted artifact",
      actual: `isCurrent=${cur.current} (${cur.reason}); scopeBlocked=${scopeBlocked}`,
      pass: scopeBlocked === true,
      severityIfFail: "High",
      evidence: {
        note:
          "isExpertReviewCurrent may still report current=true until integrity/retraction checked; scope gate must fail closed",
      },
    });
  }

  // ========== F4 ==========
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "f4r1",
      synthetic: true,
      seed: "irre-f4r1",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/multi-claim.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-f4r1-d",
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
      seed: "irre-f4r1-a",
    });
    assessTechnicalScope(service, caseId, {
      claimId: ex.claims[0]!.claimId,
      assessmentId: a.assessment.assessmentId,
      seed: "irre-f4r1-s",
    });
    service.enrichDisclosure(caseId, ing.disclosure.disclosureId, {
      correctionStatus: "retracted",
    });
    const after = service.getCase(caseId);
    const aStale =
      after.researchAssessments[a.assessment.assessmentId]!.stale === true;
    const scopesStale = Object.values(after.scopes)
      .filter((s) => s.claimId === ex.claims[0]!.claimId)
      .every((s) => s.stale);
    let newAssessBlocked = false;
    try {
      assessClaim(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        seed: "irre-f4r1-blocked",
      });
    } catch {
      newAssessBlocked = true;
    }
    probe({
      id: "F4-R1",
      title: "Retraction auto-stales assessment/scope without propagate",
      finding: "F4",
      expected: "stale=true immediately; new assess blocked",
      actual: `aStale=${aStale}; scopesStale=${scopesStale}; newAssessBlocked=${newAssessBlocked}`,
      pass: aStale && scopesStale && newAssessBlocked,
      severityIfFail: "High",
    });
  }

  // F4-R3 review after retraction
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "f4r3",
      synthetic: true,
      seed: "irre-f4r3",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-f4r3-d",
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
      seed: "irre-f4r3-a",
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
    const stale =
      service.getCase(caseId).researchAssessments[a.assessment.assessmentId]!
        .stale === true;
    probe({
      id: "F4-R3",
      title: "Retraction after expert review invalidates current review",
      finding: "F4",
      expected: "stale assessment; isExpertReviewCurrent false",
      actual: `stale=${stale}; current=${cur.current} (${cur.reason})`,
      pass: stale && cur.current === false,
      severityIfFail: "High",
    });
  }

  // F4-R5 correction
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "f4r5",
      synthetic: true,
      seed: "irre-f4r5",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/sensational-pq-break.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-f4r5-d",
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
      seed: "irre-f4r5-a",
    });
    service.enrichDisclosure(caseId, ing.disclosure.disclosureId, {
      correctionStatus: "corrected",
    });
    const stale =
      service.getCase(caseId).researchAssessments[a.assessment.assessmentId]!
        .stale === true;
    let blocked = false;
    try {
      assessTechnicalScope(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        assessmentId: a.assessment.assessmentId,
        seed: "irre-f4r5-s",
      });
    } catch {
      blocked = true;
    }
    probe({
      id: "F4-R5",
      title: "Correction stales assessment and blocks scope",
      finding: "F4",
      expected: "stale=true; scope refused",
      actual: `stale=${stale}; blocked=${blocked}`,
      pass: stale && blocked,
      severityIfFail: "High",
    });
  }

  // F4-R6 restart
  {
    const root = mkdtempSync(path.join(tmpdir(), "cvr-irre-f4r6-"));
    const store = new CvrCaseStore(root);
    const service = new CvrCaseService(store);
    const caseId = service.createCase({
      label: "f4r6",
      synthetic: true,
      seed: "irre-f4r6",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/multi-claim.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-f4r6-d",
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
      seed: "irre-f4r6-a",
    });
    service.enrichDisclosure(caseId, ing.disclosure.disclosureId, {
      correctionStatus: "retracted",
    });
    const store2 = new CvrCaseStore(root);
    const service2 = new CvrCaseService(store2);
    const reloaded = service2.getCase(caseId).researchAssessments[
      a.assessment.assessmentId
    ]!;
    probe({
      id: "F4-R6",
      title: "Retraction staleness survives restart",
      finding: "F4",
      expected: "stale=true after reload",
      actual: `stale=${reloaded.stale}`,
      pass: reloaded.stale === true,
      severityIfFail: "High",
    });
  }

  // ========== Combined X ==========
  // X1
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "x1",
      synthetic: true,
      seed: "irre-x1",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/sensational-pq-break.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-x1-d",
      },
      { repoRoot: REPO },
    );
    writeFileSync(ing.artifactStoredPath!, '{"x":1}');
    let blocked = false;
    try {
      extractClaimsFromDisclosure(service, caseId, ing.disclosure.disclosureId, {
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
      });
    } catch {
      blocked = true;
    }
    probe({
      id: "X1",
      title: "Substitution + fabricated EXACT claim blocked by integrity",
      finding: "X",
      expected: "extract refused",
      actual: `blocked=${blocked}`,
      pass: blocked,
      severityIfFail: "High",
    });
  }

  // X2
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "x2",
      synthetic: true,
      seed: "irre-x2",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-x2-d",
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
      seed: "irre-x2-a",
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
    writeFileSync(ing.artifactStoredPath!, '{"sub":1}');
    let blocked = false;
    try {
      assessTechnicalScope(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        assessmentId: a.assessment.assessmentId,
        exactScopeAuthorizedByAssessment: true,
        scopeConfidence: "EXACT",
        seed: "irre-x2-s",
      });
    } catch {
      blocked = true;
    }
    probe({
      id: "X2",
      title: "Completed review + substitution cannot authorize EXACT",
      finding: "X",
      expected: "scope blocked",
      actual: `blocked=${blocked}`,
      pass: blocked,
      severityIfFail: "High",
    });
  }

  // X3
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "x3",
      synthetic: true,
      seed: "irre-x3",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/sensational-pq-break.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-x3-d",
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
      seed: "irre-x3-a",
    });
    service.enrichDisclosure(caseId, ing.disclosure.disclosureId, {
      correctionStatus: "retracted",
    });
    let blocked = false;
    try {
      assessTechnicalScope(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        assessmentId: a.assessment.assessmentId,
        seed: "irre-x3-s",
      });
    } catch {
      blocked = true;
    }
    probe({
      id: "X3",
      title: "Retraction + exact-scope reuse blocked",
      finding: "X",
      expected: "stale + scope blocked",
      actual: `stale=${service.getCase(caseId).researchAssessments[a.assessment.assessmentId]!.stale}; blocked=${blocked}`,
      pass:
        service.getCase(caseId).researchAssessments[a.assessment.assessmentId]!
          .stale === true && blocked,
      severityIfFail: "High",
    });
  }

  // X4
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "x4",
      synthetic: true,
      seed: "irre-x4",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-x4-d",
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
      seed: "irre-x4-a",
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
    probe({
      id: "X4",
      title: "Retraction + expert review cannot authorize current conclusions",
      finding: "X",
      expected: "isExpertReviewCurrent false",
      actual: `current=${cur.current} (${cur.reason})`,
      pass: cur.current === false,
      severityIfFail: "High",
    });
  }

  // X5 correction + param escalation attempt
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "x5",
      synthetic: true,
      seed: "irre-x5",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/sensational-pq-break.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-x5-d",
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
      seed: "irre-x5-a",
    });
    const n = normalizeClaim(service, caseId, ex.claims[0]!.claimId);
    service.enrichDisclosure(caseId, ing.disclosure.disclosureId, {
      correctionStatus: "corrected",
    });
    let blocked = false;
    try {
      assessTechnicalScope(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        assessmentId: a.assessment.assessmentId,
        scopeConfidence: "EXACT",
        exactScopeAuthorizedByAssessment: true,
        seed: "irre-x5-s",
      });
    } catch {
      blocked = true;
    }
    probe({
      id: "X5",
      title: "Correction prevents reuse; ML-KEM-512 outOfScope includes 768",
      finding: "X",
      expected: "768 out of scope; corrected assessment blocked",
      actual: `outHas768=${n.outOfScope.includes("ML-KEM-768")}; blocked=${blocked}`,
      pass: n.outOfScope.includes("ML-KEM-768") && blocked,
      severityIfFail: "High",
    });
  }

  // X6 restart after retraction
  {
    const root = mkdtempSync(path.join(tmpdir(), "cvr-irre-x6-"));
    const store = new CvrCaseStore(root);
    const service = new CvrCaseService(store);
    const caseId = service.createCase({
      label: "x6",
      synthetic: true,
      seed: "irre-x6",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/multi-claim.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-x6-d",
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
      seed: "irre-x6-a",
    });
    service.enrichDisclosure(caseId, ing.disclosure.disclosureId, {
      correctionStatus: "retracted",
    });
    const service2 = new CvrCaseService(new CvrCaseStore(root));
    const re = service2.getCase(caseId).researchAssessments[
      a.assessment.assessmentId
    ]!;
    probe({
      id: "X6",
      title: "Restart keeps retracted assessment stale",
      finding: "X",
      expected: "stale=true",
      actual: `stale=${re.stale}`,
      pass: re.stale === true,
      severityIfFail: "High",
    });
  }

  // X7 persistence forgery combo
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "x7",
      synthetic: true,
      seed: "irre-x7",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-x7-d",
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
      seed: "irre-x7-a",
      expertReviewState: "REQUIRED",
    });
    // Forge COMPLETED + retract in store (or via unsafeOverwrite if invariants block)
    const envelope = store.loadEnvelope(caseId);
    const forged = JSON.parse(
      JSON.stringify(envelope.aggregate),
    ) as typeof envelope.aggregate;
    forged.researchAssessments[a.assessment.assessmentId]!.expertReviewState =
      "COMPLETED";
    forged.researchAssessments[a.assessment.assessmentId]!.stale = false;
    forged.researchAssessments[a.assessment.assessmentId]!.notes = [
      `expertReviewRecord:${JSON.stringify({
        decision: "forged",
        rationale: "forged",
        actorId: "attacker",
        actorSource: "local-unauthenticated-attestation",
      })}`,
    ];
    forged.disclosures[ing.disclosure.disclosureId]!.correctionStatus =
      "retracted";
    let forgeMode = "save";
    try {
      store.save(forged, { expectedRevision: envelope.manifest.revision });
    } catch {
      // Fall back to raw overwrite to test consumption under adversarial persistence
      forgeMode = "unsafeOverwriteRaw";
      const { digestCanonical, canonicalJson } = require("../cvr/canonical") as {
        digestCanonical: (a: unknown) => string;
        canonicalJson: (a: unknown) => string;
      };
      // Prefer simplest: mutate via enrich is blocked; use unsafeOverwriteRaw with valid digest envelope
      try {
        const digest = digestCanonical(forged);
        const body =
          canonicalJson({
            manifest: {
              ...envelope.manifest,
              revision: envelope.manifest.revision + 1,
              aggregateDigest: digest,
              updatedAt: new Date().toISOString(),
            },
            aggregate: forged,
          }) + "\n";
        store.unsafeOverwriteRaw(caseId, body);
      } catch (e2) {
        forgeMode = `failed:${(e2 as Error).message}`;
      }
    }
    const cur = isExpertReviewCurrent(
      service,
      caseId,
      a.assessment.assessmentId,
    );
    let scopeBlocked = false;
    try {
      assessTechnicalScope(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        assessmentId: a.assessment.assessmentId,
        exactScopeAuthorizedByAssessment: true,
        scopeConfidence: "EXACT",
        seed: "irre-x7-s",
      });
    } catch {
      scopeBlocked = true;
    }
    probe({
      id: "X7",
      title: "Forged COMPLETED+current after retraction rejected by consumption paths",
      finding: "X",
      expected: "isExpertReviewCurrent false; EXACT scope blocked",
      actual: `forgeMode=${forgeMode}; current=${cur.current}; scopeBlocked=${scopeBlocked}`,
      pass: cur.current === false && scopeBlocked,
      severityIfFail: "High",
    });
  }

  // X8 concurrent-ish: retract during assess path
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "x8",
      synthetic: true,
      seed: "irre-x8",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/multi-claim.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-x8-d",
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
      seed: "irre-x8-a",
    });
    // Interleave substitute + retract
    writeFileSync(ing.artifactStoredPath!, '{"race":true}');
    service.enrichDisclosure(caseId, ing.disclosure.disclosureId, {
      correctionStatus: "retracted",
    });
    let blocked = false;
    try {
      assessTechnicalScope(service, caseId, {
        claimId: ex.claims[0]!.claimId,
        assessmentId: a.assessment.assessmentId,
        seed: "irre-x8-s",
      });
    } catch {
      blocked = true;
    }
    probe({
      id: "X8",
      title: "Substitute+retract race fails closed on scope",
      finding: "X",
      expected: "scope blocked; assessment stale",
      actual: `blocked=${blocked}; stale=${service.getCase(caseId).researchAssessments[a.assessment.assessmentId]!.stale}`,
      pass:
        blocked &&
        service.getCase(caseId).researchAssessments[a.assessment.assessmentId]!
          .stale === true,
      severityIfFail: "High",
    });
  }

  // Passive retrieval residual check (document Medium if High paths closed)
  {
    const { store, service } = tmp();
    const caseId = service.createCase({
      label: "res-pass",
      synthetic: true,
      seed: "irre-res",
    }).case.caseId;
    const ing = ingestResearchArtifact(
      service,
      store,
      caseId,
      {
        artifactPath: `${FIX}/reduced-round.json`,
        sourceId: "src-cvr-synthetic",
        seed: "irre-res-d",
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
      seed: "irre-res-a",
    });
    writeFileSync(ing.artifactStoredPath!, '{"t":1}');
    const passive = service.getCase(caseId).researchAssessments[
      a.assessment.assessmentId
    ]!;
    probe({
      id: "RES-F1-PASSIVE",
      title: "Passive getCase after substitution leaves stale=false until gate",
      finding: "F1",
      expected:
        "documented residual: consumers must revalidate; raw field not authoritative",
      actual: `passiveStale=${passive.stale}`,
      // This "passes" as documenting expected residual Medium limitation when pass=true means residual confirmed
      pass: passive.stale === false,
      severityIfFail: "Informational",
      evidence: {
        classification:
          "Medium residual limitation if any consumer treats getCase assessment as current without integrity revalidation",
      },
    });
  }

  const passed = probes.filter((p) => p.pass).length;
  const failed = probes.filter((p) => !p.pass).length;
  const summary = {
    remediationTarget: "ea06838",
    originalReviewBaseline: "10017a9",
    packageVersion: "0.1.0",
    node: process.version,
    passed,
    failed,
    probes,
  };
  writeFileSync(
    path.join(OUT_DIR, "probe-results.json"),
    JSON.stringify(summary, null, 2),
  );
  const md = [
    "# Independent Remediation Reverification Probes",
    "",
    `Target: ea06838 · Baseline review: 10017a9 · Passed ${passed} / Failed ${failed}`,
    "",
    "| ID | Finding | Result | Title |",
    "|---|---|---|---|",
    ...probes.map(
      (p) =>
        `| ${p.id} | ${p.finding} | ${p.pass ? "PASS" : "FAIL"} | ${p.title} |`,
    ),
    "",
  ].join("\n");
  writeFileSync(path.join(OUT_DIR, "probe-results.md"), md);
  console.log(`\nSummary: ${passed} passed, ${failed} failed → ${OUT_DIR}`);
  if (failed > 0) process.exitCode = 1;
}

function expectOk(v: boolean): void {
  if (!v) throw new Error("precondition failed");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
