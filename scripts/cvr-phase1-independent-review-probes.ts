/**
 * Independent review probes for CVR-01 Phase 1 @ 1787765.
 * Adversarial — not a re-run of the implementer suite.
 * Exit 0 always; prints PASS/FAIL/OPEN per probe for the review report.
 */
import { mkdtempSync, symlinkSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import {
  CvrCaseService,
  CvrCaseStore,
  appendHistoryEntry,
  assertAggregateInvariants,
  canTransition,
  allowedTransitions,
  CVR_CASE_STATES,
  newCvrId,
  verifyHistoryChain,
  digestCanonical,
  type CvrCaseAggregate,
  type CvrCaseState,
} from "../cvr";

type Verdict = "BLOCKED" | "OPEN" | "PASS" | "LIMITATION";

const results: Array<{ id: string; verdict: Verdict; detail: string }> = [];

function record(id: string, verdict: Verdict, detail: string) {
  results.push({ id, verdict, detail });
  const tag = verdict.padEnd(10);
  console.log(`[${tag}] ${id}: ${detail}`);
}

function tmpStore(): CvrCaseStore {
  return new CvrCaseStore(mkdtempSync(path.join(tmpdir(), "cvr-ind-")));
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
  const scopeId = newCvrId("scope", { seed: `${seedKey}-sc` });
  svc.addScope(c.caseId, {
    scopeId,
    claimId,
    relationship: "affected",
    evidenceNotes: [],
  });
  const expId = newCvrId("exposure", { seed: `${seedKey}-e` });
  svc.addExposureAssessment(c.caseId, {
    exposureAssessmentId: expId,
    claimId,
    assetId: "asset-1",
    findingScopeId: scopeId,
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
    scopeId,
    expId,
    recId,
    planId,
    opId,
  };
}

function walkTo(svc: CvrCaseService, caseId: string, target: CvrCaseState) {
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
    if (svc.getCase(caseId).case.state === target) return;
    if (canTransition(svc.getCase(caseId).case.state, to)) {
      svc.transition(caseId, to, `→${to}`);
    }
    if (to === target) return;
  }
}

// --- Probes ---

function probeFailedAndMissingResolved() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "ind-fail");
  walkTo(svc, g.caseId, "VALIDATION_PENDING");
  let blockedMissing = false;
  try {
    svc.transition(g.caseId, "RESOLVED", "no val");
  } catch {
    blockedMissing = true;
  }
  svc.addValidation(g.caseId, {
    validationId: newCvrId("validation", { seed: "ind-fail-v" }),
    operationId: g.opId,
    assetId: "asset-1",
    expectedCryptographicState: "ML-KEM",
    observedCryptographicState: "RSA",
    evidenceReferences: [],
    artifactIntegrityReferences: [],
    verificationMethod: "lab",
    verifiedAt: "2026-11-30T01:00:00.000Z",
    outcome: "failed",
    residualExposure: "not_migrated",
    limitations: [],
    reassessmentRequired: true,
  });
  let blockedFailed = false;
  try {
    svc.transition(g.caseId, "RESOLVED", "failed");
  } catch {
    blockedFailed = true;
  }
  record(
    "IND-01-failed-missing-RESOLVED",
    blockedMissing && blockedFailed ? "BLOCKED" : "OPEN",
    `missing=${blockedMissing} failed=${blockedFailed}`,
  );
}

function probeStoreForgeResolved() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "ind-forge");
  walkTo(svc, g.caseId, "VALIDATION_PENDING");
  const env = store.loadEnvelope(g.caseId);
  const forged = structuredClone(env.aggregate) as CvrCaseAggregate;
  forged.case.state = "RESOLVED";
  const prior = forged.history[forged.history.length - 1]!;
  forged.history.push(
    appendHistoryEntry({
      caseId: g.caseId,
      sequence: prior.sequence + 1,
      kind: "state_transition",
      summary: "forge",
      payload: { from: "VALIDATION_PENDING", to: "RESOLVED", reason: "forge" },
      prior,
      seed: "ind-forge-h",
    }),
  );
  let blocked = false;
  let errMsg = "";
  try {
    store.save(forged, { expectedRevision: env.manifest.revision });
  } catch (e) {
    errMsg = String((e as Error).message);
    blocked =
      /outcome=passed|validation for every operation|INVALID_TRANSITION|CORRUPT|case_created/.test(
        errMsg,
      );
  }
  record(
    "IND-02-store-forge-RESOLVED",
    blocked ? "BLOCKED" : "OPEN",
    blocked ? `store rejected forged RESOLVED (${errMsg})` : "FORGE SUCCEEDED",
  );
}

function probeUnresolvedSiblingOperation() {
  // Two operations; only one validated passed — does RESOLVED still succeed?
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "ind-sib");
  const op2 = newCvrId("operation", { seed: "ind-sib-op2" });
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
  walkTo(svc, g.caseId, "VALIDATION_PENDING");
  svc.addValidation(g.caseId, {
    validationId: newCvrId("validation", { seed: "ind-sib-v" }),
    operationId: g.opId,
    assetId: "asset-1",
    expectedCryptographicState: "ML-KEM",
    observedCryptographicState: "ML-KEM",
    evidenceReferences: [],
    artifactIntegrityReferences: [],
    verificationMethod: "lab",
    verifiedAt: "2026-11-30T02:00:00.000Z",
    outcome: "passed",
    residualExposure: "none_identified",
    limitations: [],
    reassessmentRequired: false,
  });
  let resolved = false;
  try {
    svc.transition(g.caseId, "RESOLVED", "sibling unvalidated");
    resolved = true;
  } catch {
    resolved = false;
  }
  record(
    "IND-03-unvalidated-sibling-op",
    resolved ? "OPEN" : "BLOCKED",
    resolved
      ? "REGRESSION: RESOLVED allowed while second operation has no ValidationResult"
      : "blocked sibling gap",
  );
}

function probeLatestNotRun() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "ind-notrun");
  walkTo(svc, g.caseId, "VALIDATION_PENDING");
  svc.addValidation(g.caseId, {
    validationId: newCvrId("validation", { seed: "ind-nr-pass" }),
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
    validationId: newCvrId("validation", { seed: "ind-nr-later" }),
    operationId: g.opId,
    assetId: "asset-1",
    expectedCryptographicState: "ML-KEM",
    observedCryptographicState: "unknown",
    evidenceReferences: [],
    artifactIntegrityReferences: [],
    verificationMethod: "lab",
    verifiedAt: "2026-11-30T03:00:00.000Z",
    outcome: "not_run",
    residualExposure: "validation_inconclusive",
    limitations: [],
    reassessmentRequired: true,
  });
  let resolved = false;
  try {
    svc.transition(g.caseId, "RESOLVED", "latest not_run");
    resolved = true;
  } catch {
    resolved = false;
  }
  record(
    "IND-04-latest-not_run",
    resolved ? "OPEN" : "BLOCKED",
    resolved
      ? "REGRESSION: RESOLVED allowed when latest validation outcome is not_run"
      : "blocked not_run tip",
  );
}

function probeHistoryWithoutCaseCreated() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "ind-hist0");
  walkTo(svc, g.caseId, "VALIDATION_PENDING");
  svc.addValidation(g.caseId, {
    validationId: newCvrId("validation", { seed: "ind-hist0-v" }),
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
  // Replace history with a single forged transition — no case_created
  const entry = appendHistoryEntry({
    caseId: g.caseId,
    sequence: 1,
    kind: "state_transition",
    summary: "orphan tip",
    payload: { from: "VALIDATION_PENDING", to: "RESOLVED", reason: "no genesis" },
    seed: "ind-hist0-h",
  });
  forged.history = [entry];
  forged.case.state = "RESOLVED";
  let blocked = false;
  let errMsg = "";
  try {
    store.save(forged, { expectedRevision: env.manifest.revision });
  } catch (e) {
    blocked = true;
    errMsg = String((e as Error).message);
  }
  record(
    "IND-05-history-without-case_created",
    blocked ? "BLOCKED" : "OPEN",
    blocked
      ? errMsg
      : "REGRESSION: store accepted RESOLVED history lacking case_created genesis",
  );
}

function probeSaveWithoutExpectedRevision() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "ind-cas");
  const env = store.loadEnvelope(g.caseId);
  const a = structuredClone(env.aggregate) as CvrCaseAggregate;
  a.case.label = "writer-a";
  let rejectedBlind = false;
  try {
    // @ts-expect-error intentional missing CAS
    store.save(a);
  } catch {
    rejectedBlind = true;
  }
  let rejectedEmpty = false;
  try {
    // @ts-expect-error intentional
    store.save(a, {});
  } catch {
    rejectedEmpty = true;
  }
  // Proper CAS still serializes: first wins, second mismatches
  store.save(a, { expectedRevision: env.manifest.revision });
  const b = structuredClone(a) as CvrCaseAggregate;
  b.case.label = "writer-b";
  let casBlocked = false;
  try {
    store.save(b, { expectedRevision: env.manifest.revision });
  } catch {
    casBlocked = true;
  }
  record(
    "IND-06-save-without-CAS",
    rejectedBlind && rejectedEmpty && casBlocked ? "BLOCKED" : "OPEN",
    `blindRejected=${rejectedBlind} emptyRejected=${rejectedEmpty} staleCas=${casBlocked}`,
  );
}

function probeTrueConcurrentWithCAS() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "ind-race");
  const env = store.loadEnvelope(g.caseId);
  const snap = path.join(store.rootDir, "snap.json");
  writeFileSync(
    snap,
    JSON.stringify({
      expectedRevision: env.manifest.revision,
      aggregate: env.aggregate,
    }),
  );
  const writer = path.join(process.cwd(), "scripts/cvr-concurrent-writer.ts");
  const run = (label: string) =>
    spawnSync("npx", ["tsx", writer, store.rootDir, snap, label], {
      encoding: "utf8",
      cwd: process.cwd(),
    });
  const r1 = run("A");
  const r2 = run("B");
  const oks = [r1.stdout, r2.stdout].filter((s) => (s || "").includes("OK")).length;
  const errs = [r1.stdout, r2.stdout].filter((s) => (s || "").includes("ERR:")).length;
  record(
    "IND-07-cross-process-CAS",
    oks === 1 && errs === 1 ? "BLOCKED" : "OPEN",
    `oks=${oks} errs=${errs} finalRev=${store.loadEnvelope(g.caseId).manifest.revision}`,
  );
}

function probeResidualStaleAndMissing() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "ind-rr");
  walkTo(svc, g.caseId, "VALIDATION_PENDING");
  let missingBlocked = false;
  try {
    svc.transition(g.caseId, "CLOSED_WITH_RESIDUAL_RISK", "no accept");
  } catch {
    missingBlocked = true;
  }
  svc.acceptResidualRisk(g.caseId, {
    acceptedBy: "ciso",
    rationale: "ok",
    planId: g.planId,
  });
  const plan2 = newCvrId("plan", { seed: "ind-rr-p2" });
  svc.supersedePlan(g.caseId, g.planId, {
    responsePlanId: plan2,
    disclosureId: g.disclosureId,
    claimIds: [g.claimId],
    affectedAssetIds: ["asset-1"],
    recommendationIds: [g.recId],
    planVersion: 2,
    createdAt: "2026-11-30T04:00:00.000Z",
    approvalStatus: "none",
    residualRisks: ["changed"],
  });
  let staleBlocked = false;
  try {
    svc.transition(g.caseId, "CLOSED_WITH_RESIDUAL_RISK", "stale");
  } catch {
    staleBlocked = true;
  }
  record(
    "IND-08-residual-missing-stale",
    missingBlocked && staleBlocked ? "BLOCKED" : "OPEN",
    `missing=${missingBlocked} stale=${staleBlocked}`,
  );
}

function probeApprovalNotBoundToAssessmentVersions() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "ind-bind");
  walkTo(svc, g.caseId, "VALIDATION_PENDING");
  // Accept while approved + bound
  svc.acceptResidualRisk(g.caseId, {
    acceptedBy: "ciso",
    rationale: "bound acceptance",
    planId: g.planId,
  });
  // New research assessment after approval must invalidate plan approval
  svc.addResearchAssessment(g.caseId, {
    assessmentId: newCvrId("research", { seed: "ind-bind-ra1" }),
    claimId: g.claimId,
    version: 1,
    assessedAt: "2026-11-30T00:00:00.000Z",
    sourceAuthenticity: "UNVERIFIED",
    researchProvenance: "lab",
    technicalSubstantiation: "insufficient_evidence",
    peerReviewOrPublicationStatus: "none",
    independentReproduction: "unassessed",
    attackModelClarity: "unclear",
    complexityAssumptions: "n/a",
    practicalFeasibility: "requires_expert_review",
    implementationSpecificity: "n/a",
    knownLimitations: [],
    correctionsOrDisputes: [],
    notes: ["v1 after approval"],
  });
  const status = svc.getCase(g.caseId).plans[g.planId]!.approvalStatus;
  let closed = false;
  try {
    svc.transition(g.caseId, "CLOSED_WITH_RESIDUAL_RISK", "post-assessment");
    closed = true;
  } catch {
    closed = false;
  }
  const blocked = status === "invalidated" && !closed;
  record(
    "IND-09-approval-assessment-binding",
    blocked ? "BLOCKED" : "OPEN",
    blocked
      ? "approval invalidated / closure blocked after post-approval assessment"
      : `REGRESSION: status=${status} closed=${closed}`,
  );
}

function probeScopeClaimAndCycle() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "ind-scope");
  const claim2 = newCvrId("claim", { seed: "ind-scope-c2" });
  svc.addClaim(g.caseId, {
    claimId: claim2,
    disclosureId: g.disclosureId,
    claimType: "other",
    evidenceReferences: [],
    extractionMethod: "manual",
    expertReviewStatus: "pending",
    confidence: "unknown",
    limitations: [],
  });
  const scope2 = newCvrId("scope", { seed: "ind-scope-sc2" });
  svc.addScope(g.caseId, {
    scopeId: scope2,
    claimId: claim2,
    relationship: "excluded_by_finding",
    evidenceNotes: [],
  });
  let scopeBlocked = false;
  try {
    svc.addExposureAssessment(g.caseId, {
      exposureAssessmentId: newCvrId("exposure", { seed: "ind-scope-bad" }),
      claimId: g.claimId,
      assetId: "a",
      findingScopeId: scope2,
      matchingEvidenceIds: [],
      integrityVerificationReferences: [],
      custodyReferences: [],
      exposureState: "UNKNOWN",
      confidence: "unknown",
      rationale: ["bad"],
      assessedAt: "2026-11-30T00:00:00.000Z",
      assessmentVersion: 1,
    });
  } catch {
    scopeBlocked = true;
  }

  const e1 = newCvrId("exposure", { seed: "ind-cyc-1" });
  const e2 = newCvrId("exposure", { seed: "ind-cyc-2" });
  svc.addExposureAssessment(g.caseId, {
    exposureAssessmentId: e1,
    claimId: g.claimId,
    assetId: "c",
    matchingEvidenceIds: [],
    integrityVerificationReferences: [],
    custodyReferences: [],
    exposureState: "UNKNOWN",
    confidence: "unknown",
    rationale: ["1"],
    assessedAt: "2026-11-30T00:00:00.000Z",
    assessmentVersion: 1,
  });
  svc.addExposureAssessment(g.caseId, {
    exposureAssessmentId: e2,
    claimId: g.claimId,
    assetId: "c",
    matchingEvidenceIds: [],
    integrityVerificationReferences: [],
    custodyReferences: [],
    exposureState: "UNKNOWN",
    confidence: "unknown",
    rationale: ["2"],
    assessedAt: "2026-11-30T00:00:01.000Z",
    assessmentVersion: 2,
    supersedesAssessmentId: e1,
  });
  const env = store.loadEnvelope(g.caseId);
  const forged = structuredClone(env.aggregate) as CvrCaseAggregate;
  forged.exposures[e1]!.supersedesAssessmentId = e2;
  let cycleBlocked = false;
  try {
    store.save(forged, { expectedRevision: env.manifest.revision });
  } catch {
    cycleBlocked = true;
  }
  record(
    "IND-10-scope-and-cycle",
    scopeBlocked && cycleBlocked ? "BLOCKED" : "OPEN",
    `scopeCrossClaim=${scopeBlocked} cycle=${cycleBlocked}`,
  );
}

function probeSymlinkAndHistoryTamper() {
  const base = mkdtempSync(path.join(tmpdir(), "cvr-ind-sym-"));
  const real = path.join(base, "real");
  mkdirSync(real);
  const link = path.join(base, "link");
  symlinkSync(real, link);
  let symBlocked = false;
  try {
    new CvrCaseStore(link);
  } catch {
    symBlocked = true;
  }

  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "ind-hist");
  const agg = svc.getCase(g.caseId);
  const tampered = structuredClone(agg) as CvrCaseAggregate;
  tampered.history[0]!.payload = { hacked: true };
  let histBlocked = false;
  try {
    assertAggregateInvariants(tampered);
  } catch {
    histBlocked = true;
  }
  // Digest binding check
  const h0 = agg.history[0]!;
  const preimageHasCaseAndSeq =
    h0.caseId === g.caseId &&
    h0.sequence === 1 &&
    verifyHistoryChain(agg.history).ok;
  record(
    "IND-11-symlink-history",
    symBlocked && histBlocked && preimageHasCaseAndSeq ? "BLOCKED" : "OPEN",
    `symlink=${symBlocked} histTamper=${histBlocked} caseSeqBound=${preimageHasCaseAndSeq}`,
  );
}

function probeTransitionMatrix() {
  let mismatches = 0;
  for (const from of CVR_CASE_STATES) {
    const allowed = new Set(allowedTransitions(from));
    for (const to of CVR_CASE_STATES) {
      if (canTransition(from, to) !== allowed.has(to)) mismatches++;
      if (from === to && canTransition(from, to)) mismatches++;
    }
  }
  // Semantic: IN_PROGRESS → RESOLVED must be false
  const semanticOk =
    !canTransition("INGESTED", "RESOLVED") &&
    !canTransition("IN_PROGRESS", "RESOLVED") &&
    canTransition("VALIDATION_PENDING", "RESOLVED");
  record(
    "IND-12-transition-matrix",
    mismatches === 0 && semanticOk ? "PASS" : "OPEN",
    `mismatches=${mismatches} semanticOk=${semanticOk}`,
  );
}

function probeHashChainTrustBoundary() {
  // Demonstrate whole-store rewrite: recompute digests after mutating history tip summary
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "ind-trust");
  const env = store.loadEnvelope(g.caseId);
  const rewritten = structuredClone(env.aggregate) as CvrCaseAggregate;
  // Rebuild valid chain claiming a fake summary by reconstructing via appendHistoryEntry
  const fresh = appendHistoryEntry({
    caseId: g.caseId,
    sequence: 1,
    kind: "case_created",
    summary: "ATTACKER REWROTE GENESIS",
    payload: { caseId: g.caseId, label: "pwned", state: "INGESTED" },
    seed: "ind-trust-rewrite",
  });
  rewritten.history = [fresh];
  // Keep other entities; state still INGESTED
  rewritten.case.state = "INGESTED";
  // Fix claim etc case consistency already ok
  let accepted = false;
  try {
    store.save(rewritten, { expectedRevision: env.manifest.revision });
    accepted = true;
  } catch (e) {
    accepted = false;
    console.log("  rewrite err", e);
  }
  record(
    "IND-13-hash-chain-trust-boundary",
    "LIMITATION",
    accepted
      ? "CONFIRMED: store-controlling writer can rewrite history with valid recomputed digests (not an external trust anchor)"
      : "rewrite unexpectedly rejected — recheck",
  );
}

function probeCrossCaseEntity() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const a = seed(svc, "ind-xa");
  const b = seed(svc, "ind-xb");
  const env = store.loadEnvelope(a.caseId);
  const forged = structuredClone(env.aggregate) as CvrCaseAggregate;
  const foreign = svc.getCase(b.caseId).claims[b.claimId]!;
  forged.claims[foreign.claimId] = { ...foreign };
  forged.case.claimIds.push(foreign.claimId);
  let blocked = false;
  try {
    store.save(forged, { expectedRevision: env.manifest.revision });
  } catch {
    blocked = true;
  }
  record(
    "IND-14-cross-case",
    blocked ? "BLOCKED" : "OPEN",
    blocked ? "cross-case claim rejected" : "ACCEPTED foreign claim",
  );
}

function probePositiveControls() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "ind-pos");
  walkTo(svc, g.caseId, "VALIDATION_PENDING");
  svc.addValidation(g.caseId, {
    validationId: newCvrId("validation", { seed: "ind-pos-v" }),
    operationId: g.opId,
    assetId: "asset-1",
    expectedCryptographicState: "ML-KEM",
    observedCryptographicState: "ML-KEM",
    evidenceReferences: [],
    artifactIntegrityReferences: [],
    verificationMethod: "lab",
    verifiedAt: "2026-11-30T05:00:00.000Z",
    outcome: "passed",
    residualExposure: "none_identified",
    limitations: [],
    reassessmentRequired: false,
  });
  const resolved = svc.transition(g.caseId, "RESOLVED", "ok").case.state === "RESOLVED";

  const store2 = tmpStore();
  const svc2 = new CvrCaseService(store2);
  const g2 = seed(svc2, "ind-pos2");
  walkTo(svc2, g2.caseId, "VALIDATION_PENDING");
  svc2.acceptResidualRisk(g2.caseId, {
    acceptedBy: "ciso",
    rationale: "controls",
    planId: g2.planId,
  });
  const closed =
    svc2.transition(g2.caseId, "CLOSED_WITH_RESIDUAL_RISK", "ok").case.state ===
    "CLOSED_WITH_RESIDUAL_RISK";
  record(
    "IND-15-positive-controls",
    resolved && closed ? "PASS" : "OPEN",
    `resolved=${resolved} residualClosed=${closed}`,
  );
}

function main() {
  console.log("CVR-01 Phase 1 independent review probes @ 1787765\n");
  probeFailedAndMissingResolved();
  probeStoreForgeResolved();
  probeUnresolvedSiblingOperation();
  probeLatestNotRun();
  probeHistoryWithoutCaseCreated();
  probeSaveWithoutExpectedRevision();
  probeTrueConcurrentWithCAS();
  probeResidualStaleAndMissing();
  probeApprovalNotBoundToAssessmentVersions();
  probeScopeClaimAndCycle();
  probeSymlinkAndHistoryTamper();
  probeTransitionMatrix();
  probeHashChainTrustBoundary();
  probeCrossCaseEntity();
  probePositiveControls();

  const open = results.filter((r) => r.verdict === "OPEN");
  const blocked = results.filter((r) => r.verdict === "BLOCKED");
  const limitations = results.filter((r) => r.verdict === "LIMITATION");
  const passes = results.filter((r) => r.verdict === "PASS");
  console.log("\n--- summary ---");
  console.log(
    JSON.stringify(
      {
        blocked: blocked.length,
        open: open.length,
        limitations: limitations.length,
        pass: passes.length,
        openIds: open.map((r) => r.id),
      },
      null,
      2,
    ),
  );
}

main();
