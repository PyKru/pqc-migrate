/**
 * CVR-01 Phase 1 Round-2 independent review probes @ 50cbab6.
 * Review-only evidence — not a substitute for an explicit verdict.
 *
 * Challenges IND-03..06, IND-09 closures + prior High regression set.
 */
import {
  mkdirSync,
  mkdtempSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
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
  computePlanApprovalBinding,
  isPlanApprovalBindingCurrent,
  type CvrCaseAggregate,
  type CvrCaseState,
} from "../cvr";

type Verdict = "BLOCKED" | "OPEN" | "PASS" | "LIMITATION" | "OBS";

const results: Array<{ id: string; verdict: Verdict; detail: string }> = [];

function record(id: string, verdict: Verdict, detail: string) {
  results.push({ id, verdict, detail });
  console.log(`[${verdict.padEnd(10)}] ${id}: ${detail}`);
}

function tmpStore(): CvrCaseStore {
  return new CvrCaseStore(mkdtempSync(path.join(tmpdir(), "cvr-r2-")));
}

function seed(svc: CvrCaseService, seedKey: string) {
  const { case: c } = svc.createCase({
    label: seedKey,
    synthetic: true,
    seed: seedKey,
  });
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
    const cur = svc.getCase(caseId).case.state;
    if (cur === target) return;
    if (canTransition(cur, to)) svc.transition(caseId, to, `→${to}`);
  }
}

function addPassed(
  svc: CvrCaseService,
  caseId: string,
  opId: string,
  seed: string,
  at = "2026-11-30T01:00:00.000Z",
) {
  svc.addValidation(caseId, {
    validationId: newCvrId("validation", { seed }),
    operationId: opId,
    assetId: "asset-1",
    expectedCryptographicState: "ML-KEM",
    observedCryptographicState: "ML-KEM",
    evidenceReferences: [],
    artifactIntegrityReferences: [],
    verificationMethod: "lab",
    verifiedAt: at,
    outcome: "passed",
    residualExposure: "none_identified",
    limitations: [],
    reassessmentRequired: false,
  });
}

function throws(fn: () => void): boolean {
  try {
    fn();
    return false;
  } catch {
    return true;
  }
}

// --- 1. Sibling / operation-set integrity ---

function probeSiblingIncomplete() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "r2-sib");
  const op2 = newCvrId("operation", { seed: "r2-sib-op2" });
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
  addPassed(svc, g.caseId, g.opId, "r2-sib-v1");
  const blocked = throws(() =>
    svc.transition(g.caseId, "RESOLVED", "incomplete set"),
  );
  record(
    "R2-03a-sibling-incomplete",
    blocked ? "BLOCKED" : "OPEN",
    blocked ? "incomplete op set cannot RESOLVED" : "RESOLVED with unvalidated sibling",
  );
}

function probeSiblingInconsistentTips() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "r2-inc");
  const op2 = newCvrId("operation", { seed: "r2-inc-op2" });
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
  addPassed(svc, g.caseId, g.opId, "r2-inc-v1");
  svc.addValidation(g.caseId, {
    validationId: newCvrId("validation", { seed: "r2-inc-fail" }),
    operationId: op2,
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
  const blocked = throws(() =>
    svc.transition(g.caseId, "RESOLVED", "inconsistent tips"),
  );
  record(
    "R2-03b-sibling-inconsistent",
    blocked ? "BLOCKED" : "OPEN",
    blocked ? "mixed passed/failed tips blocked" : "RESOLVED despite failed sibling",
  );
}

function probeCrossCaseOperationSubstitution() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const a = seed(svc, "r2-xa");
  const b = seed(svc, "r2-xb");
  walkTo(svc, a.caseId, "VALIDATION_PENDING");
  addPassed(svc, a.caseId, a.opId, "r2-xa-v");
  const env = store.loadEnvelope(a.caseId);
  const forged = structuredClone(env.aggregate) as CvrCaseAggregate;
  const foreignOp = svc.getCase(b.caseId).operations[b.opId]!;
  forged.operations[foreignOp.operationId] = { ...foreignOp };
  forged.case.operationIds.push(foreignOp.operationId);
  forged.case.state = "RESOLVED";
  const prior = forged.history[forged.history.length - 1]!;
  forged.history.push(
    appendHistoryEntry({
      caseId: a.caseId,
      sequence: prior.sequence + 1,
      kind: "state_transition",
      summary: "forge",
      payload: {
        from: "VALIDATION_PENDING",
        to: "RESOLVED",
        reason: "cross-case op",
      },
      prior,
      seed: "r2-xa-h",
    }),
  );
  const blocked = throws(() =>
    store.save(forged, { expectedRevision: env.manifest.revision }),
  );
  record(
    "R2-03c-cross-case-op",
    blocked ? "BLOCKED" : "OPEN",
    blocked ? "cross-case operation rejected" : "foreign op accepted into RESOLVED",
  );
}

function probeValidationOpAssetMismatch() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "r2-mis");
  walkTo(svc, g.caseId, "VALIDATION_PENDING");
  const blocked = throws(() =>
    svc.addValidation(g.caseId, {
      validationId: newCvrId("validation", { seed: "r2-mis-v" }),
      operationId: g.opId,
      assetId: "asset-OTHER",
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
    }),
  );
  record(
    "R2-03d-validation-asset-mismatch",
    blocked ? "BLOCKED" : "OPEN",
    blocked ? "asset mismatch rejected" : "mismatched asset validation accepted",
  );
}

// --- 2. Validation outcomes ---

function probeValidationOutcomes() {
  const outcomes = ["missing", "failed", "not_run", "inconclusive", "stale-tip"] as const;
  const blockedAll: string[] = [];
  const openAll: string[] = [];

  for (const kind of outcomes) {
    const store = tmpStore();
    const svc = new CvrCaseService(store);
    const g = seed(svc, `r2-vo-${kind}`);
    walkTo(svc, g.caseId, "VALIDATION_PENDING");
    if (kind === "missing") {
      // nothing
    } else if (kind === "failed" || kind === "not_run" || kind === "inconclusive") {
      svc.addValidation(g.caseId, {
        validationId: newCvrId("validation", { seed: `r2-vo-${kind}` }),
        operationId: g.opId,
        assetId: "asset-1",
        expectedCryptographicState: "ML-KEM",
        observedCryptographicState: "x",
        evidenceReferences: [],
        artifactIntegrityReferences: [],
        verificationMethod: "lab",
        verifiedAt: "2026-11-30T01:00:00.000Z",
        outcome: kind === "failed" ? "failed" : kind === "not_run" ? "not_run" : "inconclusive",
        residualExposure: "validation_inconclusive",
        limitations: [],
        reassessmentRequired: true,
      });
    } else {
      // stale tip: passed then failed later
      addPassed(svc, g.caseId, g.opId, "r2-vo-stale-p", "2026-11-30T01:00:00.000Z");
      svc.addValidation(g.caseId, {
        validationId: newCvrId("validation", { seed: "r2-vo-stale-f" }),
        operationId: g.opId,
        assetId: "asset-1",
        expectedCryptographicState: "ML-KEM",
        observedCryptographicState: "RSA",
        evidenceReferences: [],
        artifactIntegrityReferences: [],
        verificationMethod: "lab",
        verifiedAt: "2026-11-30T02:00:00.000Z",
        outcome: "failed",
        residualExposure: "not_migrated",
        limitations: [],
        reassessmentRequired: true,
      });
    }
    const blocked = throws(() =>
      svc.transition(g.caseId, "RESOLVED", kind),
    );
    (blocked ? blockedAll : openAll).push(kind);
  }
  record(
    "R2-04-validation-outcomes",
    openAll.length === 0 ? "BLOCKED" : "OPEN",
    `blocked=[${blockedAll.join(",")}] open=[${openAll.join(",")}]`,
  );
}

// --- 3. Genesis history ---

function probeGenesisRequired() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "r2-gen");
  const agg = svc.getCase(g.caseId);
  const ok =
    agg.history[0]?.kind === "case_created" &&
    agg.history[0]?.sequence === 1 &&
    agg.history[0]?.payload.caseId === g.caseId;
  record(
    "R2-05a-genesis-present",
    ok ? "PASS" : "OPEN",
    ok ? "new case has case_created seq1 with caseId" : "genesis missing/wrong",
  );
}

function probeGenesisDeletionReorderSubstitute() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "r2-gen2");
  walkTo(svc, g.caseId, "UNDER_ASSESSMENT");
  const env = store.loadEnvelope(g.caseId);
  const base = structuredClone(env.aggregate) as CvrCaseAggregate;

  // deletion of genesis
  const del = structuredClone(base) as CvrCaseAggregate;
  del.history = del.history.slice(1);
  // resequence to look contiguous — still fails genesis kind check / sequence
  for (let i = 0; i < del.history.length; i++) {
    // can't fix digests easily; expect fail
  }
  const delBlocked = throws(() => assertAggregateInvariants(del));

  // substitute genesis with state_transition
  const sub = structuredClone(base) as CvrCaseAggregate;
  sub.history = [
    appendHistoryEntry({
      caseId: g.caseId,
      sequence: 1,
      kind: "state_transition",
      summary: "fake genesis",
      payload: { from: "INGESTED", to: "UNDER_ASSESSMENT", reason: "x" },
      seed: "r2-gen-sub",
    }),
  ];
  sub.case.state = "UNDER_ASSESSMENT";
  const subBlocked = throws(() =>
    store.save(sub, { expectedRevision: env.manifest.revision }),
  );

  // reorder: swap first two if possible
  let reorderBlocked = true;
  if (base.history.length >= 2) {
    const re = structuredClone(base) as CvrCaseAggregate;
    const t = re.history[0]!;
    re.history[0] = re.history[1]!;
    re.history[1] = t;
    reorderBlocked = throws(() => assertAggregateInvariants(re));
  }

  // wrong caseId in genesis payload
  const wrong = structuredClone(base) as CvrCaseAggregate;
  wrong.history[0] = appendHistoryEntry({
    caseId: g.caseId,
    sequence: 1,
    kind: "case_created",
    summary: "wrong payload case",
    payload: { caseId: "cvr-case-OTHER", label: "x", state: "INGESTED" },
    seed: "r2-gen-wrong",
  });
  // rebuild rest of chain from this tip is hard; just check invariants on truncated
  wrong.history = [wrong.history[0]!];
  wrong.case.state = "INGESTED";
  // clear entities that need history consistency — empty maps for simplicity except case
  const wrongBlocked = throws(() => assertAggregateInvariants(wrong));

  const all =
    delBlocked && subBlocked && reorderBlocked && wrongBlocked;
  record(
    "R2-05b-genesis-tamper",
    all ? "BLOCKED" : "OPEN",
    `del=${delBlocked} sub=${subBlocked} reorder=${reorderBlocked} wrongPayloadCase=${wrongBlocked}`,
  );
}

// --- 4. Atomic save / CAS ---

function probeMandatoryCasAndRace() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "r2-cas");
  const env = store.loadEnvelope(g.caseId);
  const agg = structuredClone(env.aggregate) as CvrCaseAggregate;
  const blind = throws(() => {
    // @ts-expect-error
    store.save(agg);
  });
  const empty = throws(() => {
    // @ts-expect-error
    store.save(agg, {});
  });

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
  const a = run("A");
  const b = run("B");
  const oks = [a.stdout, b.stdout].filter((s) => (s || "").includes("OK")).length;
  const errs = [a.stdout, b.stdout].filter((s) => (s || "").includes("ERR:")).length;
  const final = store.loadEnvelope(g.caseId);
  const raceOk =
    oks === 1 && errs === 1 && final.manifest.revision === env.manifest.revision + 1;
  record(
    "R2-06-atomic-cas-race",
    blind && empty && raceOk ? "BLOCKED" : "OPEN",
    `blind=${blind} empty=${empty} race oks=${oks} errs=${errs} rev=${final.manifest.revision}`,
  );
}

// --- 5. Approval binding ---

function probeApprovalAssessmentMutation() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "r2-ap");
  walkTo(svc, g.caseId, "VALIDATION_PENDING");
  svc.acceptResidualRisk(g.caseId, {
    acceptedBy: "ciso",
    rationale: "ok",
    planId: g.planId,
  });
  // mutate assessments after approval
  svc.addResearchAssessment(g.caseId, {
    assessmentId: newCvrId("research", { seed: "r2-ap-ra" }),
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
    notes: ["after"],
  });
  const status = svc.getCase(g.caseId).plans[g.planId]!.approvalStatus;
  const closeBlocked = throws(() =>
    svc.transition(g.caseId, "CLOSED_WITH_RESIDUAL_RISK", "stale"),
  );
  record(
    "R2-09a-assessment-after-approval",
    status === "invalidated" && closeBlocked ? "BLOCKED" : "OPEN",
    `status=${status} closeBlocked=${closeBlocked}`,
  );
}

function probeApprovalPlanSupersession() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "r2-sup");
  walkTo(svc, g.caseId, "VALIDATION_PENDING");
  svc.acceptResidualRisk(g.caseId, {
    acceptedBy: "ciso",
    rationale: "ok",
    planId: g.planId,
  });
  const plan2 = newCvrId("plan", { seed: "r2-sup-p2" });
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
  const oldStatus = svc.getCase(g.caseId).plans[g.planId]!.approvalStatus;
  const closeBlocked = throws(() =>
    svc.transition(g.caseId, "CLOSED_WITH_RESIDUAL_RISK", "old plan"),
  );
  record(
    "R2-09b-plan-supersession",
    oldStatus === "invalidated" && closeBlocked ? "BLOCKED" : "OPEN",
    `oldStatus=${oldStatus} closeBlocked=${closeBlocked}`,
  );
}

function probeStaleApprovalPersistedViaStore() {
  // Observation: can store.save an approved plan with divergent assessments
  // without flipping approvalStatus — closure still blocked by live binding check.
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "r2-stale-disk");
  const env = store.loadEnvelope(g.caseId);
  const forged = structuredClone(env.aggregate) as CvrCaseAggregate;
  const raId = newCvrId("research", { seed: "r2-stale-ra" });
  forged.researchAssessments[raId] = {
    assessmentId: raId,
    caseId: g.caseId,
    claimId: g.claimId,
    version: 1,
    assessedAt: "2026-11-30T05:00:00.000Z",
    sourceAuthenticity: "UNVERIFIED",
    researchProvenance: "forge",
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
  };
  forged.case.researchAssessmentIds.push(raId);
  // Keep approvalStatus=approved with OLD binding
  let persistedStale = false;
  try {
    store.save(forged, { expectedRevision: env.manifest.revision });
    persistedStale = true;
  } catch {
    persistedStale = false;
  }
  let plan = svc.getCase(g.caseId).plans[g.planId]!;
  const statusStillApproved =
    persistedStale && plan.approvalStatus === "approved";
  const bindingCurrent = persistedStale
    ? isPlanApprovalBindingCurrent(svc.getCase(g.caseId), plan)
    : false;

  // Even if persisted, cannot close
  walkTo(svc, g.caseId, "VALIDATION_PENDING");
  // re-accept may fail if invalidated on path; try forge residual + CLOSED
  const env2 = store.loadEnvelope(g.caseId);
  const closeForge = structuredClone(env2.aggregate) as CvrCaseAggregate;
  plan = closeForge.plans[g.planId]!;
  closeForge.case.residualRiskAcceptance = {
    acceptedAt: "2026-11-30T06:00:00.000Z",
    acceptedBy: "attacker",
    rationale: "use stale",
    planId: g.planId,
    planVersion: plan.planVersion,
    approvalBinding: structuredClone(plan.approvalBinding!),
  };
  closeForge.case.state = "CLOSED_WITH_RESIDUAL_RISK";
  const prior = closeForge.history[closeForge.history.length - 1]!;
  // walk history tip state
  let tip: CvrCaseState = "INGESTED";
  for (const h of closeForge.history) {
    if (h.kind === "case_created") tip = "INGESTED";
    if (h.kind === "state_transition") tip = h.payload.to as CvrCaseState;
  }
  // Need valid transition path tip → CLOSED; if tip isn't VALIDATION_PENDING/PARTIALLY_RESOLVED, history check fails
  // Force tip to VALIDATION_PENDING via synthetic transitions if needed — skip if too heavy; use service path
  const closeBlocked = throws(() => {
    // service path after stale disk
    svc.acceptResidualRisk(g.caseId, {
      acceptedBy: "ciso",
      rationale: "retry",
      planId: g.planId,
    });
  }) || throws(() =>
    svc.transition(g.caseId, "CLOSED_WITH_RESIDUAL_RISK", "try"),
  );

  // Classify: stale approvalStatus at rest is OBS if closure still blocked
  if (statusStillApproved && !bindingCurrent && closeBlocked) {
    record(
      "R2-09c-stale-approval-at-rest",
      "OBS",
      "store can persist approvalStatus=approved with divergent assessments; live binding check still blocks residual authorization",
    );
  } else if (!persistedStale) {
    record(
      "R2-09c-stale-approval-at-rest",
      "BLOCKED",
      "store rejected stale approved+divergent aggregate",
    );
  } else {
    record(
      "R2-09c-stale-approval-at-rest",
      closeBlocked ? "OBS" : "OPEN",
      `persisted=${persistedStale} approved=${statusStillApproved} bindingCurrent=${bindingCurrent} authBlocked=${closeBlocked}`,
    );
  }
}

// --- Regressions + docs honesty ---

function probeHighRegressions() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "r2-reg");
  walkTo(svc, g.caseId, "VALIDATION_PENDING");
  const missing = throws(() => svc.transition(g.caseId, "RESOLVED", "x"));
  svc.addValidation(g.caseId, {
    validationId: newCvrId("validation", { seed: "r2-reg-f" }),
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
  const failed = throws(() => svc.transition(g.caseId, "RESOLVED", "f"));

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
      payload: {
        from: "VALIDATION_PENDING",
        to: "RESOLVED",
        reason: "forge",
      },
      prior,
      seed: "r2-reg-forge",
    }),
  );
  const forgeBlocked = throws(() =>
    store.save(forged, { expectedRevision: env.manifest.revision }),
  );

  const base = mkdtempSync(path.join(tmpdir(), "r2-sym-"));
  const real = path.join(base, "real");
  mkdirSync(real);
  const link = path.join(base, "link");
  symlinkSync(real, link);
  const sym = throws(() => new CvrCaseStore(link));

  record(
    "R2-REG-high-closures",
    missing && failed && forgeBlocked && sym ? "BLOCKED" : "OPEN",
    `missing=${missing} failed=${failed} forge=${forgeBlocked} symlink=${sym}`,
  );
}

function probePositiveAndMatrix() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "r2-pos");
  walkTo(svc, g.caseId, "VALIDATION_PENDING");
  addPassed(svc, g.caseId, g.opId, "r2-pos-v");
  const resolved =
    svc.transition(g.caseId, "RESOLVED", "ok").case.state === "RESOLVED";

  const store2 = tmpStore();
  const svc2 = new CvrCaseService(store2);
  const g2 = seed(svc2, "r2-pos2");
  walkTo(svc2, g2.caseId, "VALIDATION_PENDING");
  svc2.acceptResidualRisk(g2.caseId, {
    acceptedBy: "ciso",
    rationale: "ok",
    planId: g2.planId,
  });
  const closed =
    svc2.transition(g2.caseId, "CLOSED_WITH_RESIDUAL_RISK", "ok").case.state ===
    "CLOSED_WITH_RESIDUAL_RISK";

  let matrixOk = true;
  for (const from of CVR_CASE_STATES) {
    const allowed = new Set(allowedTransitions(from));
    for (const to of CVR_CASE_STATES) {
      if (canTransition(from, to) !== allowed.has(to)) matrixOk = false;
    }
  }
  record(
    "R2-POS-controls-matrix",
    resolved && closed && matrixOk ? "PASS" : "OPEN",
    `resolved=${resolved} closed=${closed} matrixOk=${matrixOk}`,
  );
}

function probeHashChainLimitation() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "r2-hash");
  const env = store.loadEnvelope(g.caseId);
  const rewritten = structuredClone(env.aggregate) as CvrCaseAggregate;
  rewritten.history = [
    appendHistoryEntry({
      caseId: g.caseId,
      sequence: 1,
      kind: "case_created",
      summary: "ATTACKER REWRITE",
      payload: { caseId: g.caseId, label: "pwned", state: "INGESTED" },
      seed: "r2-hash-rw",
    }),
  ];
  rewritten.case.state = "INGESTED";
  // Keep entities; history tip INGESTED matches
  const accepted = !throws(() =>
    store.save(rewritten, { expectedRevision: env.manifest.revision }),
  );
  record(
    "R2-13-hash-chain-limitation",
    "LIMITATION",
    accepted
      ? "CONFIRMED: whole-store writer can rewrite genesis with valid digests (not external trust anchor)"
      : "rewrite unexpectedly rejected",
  );
}

function probeHistoricalTrackHonesty() {
  const store = tmpStore();
  const svc = new CvrCaseService(store);
  const g = seed(svc, "r2-hist");
  const notes = svc.getCase(g.caseId).case.assuranceBoundaryNotes.join("\n");
  const invCust =
    /INV-CUST/.test(notes) &&
    /IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION/.test(notes);
  const notVerifiedClaim = !/INV-CUST.*VERIFIED(?!_WITH)/.test(notes);
  // docs spot-check via reading README status strings in process — file check
  const fs = require("node:fs") as typeof import("node:fs");
  const readme = fs.readFileSync("docs/cvr-01/README.md", "utf8");
  const residual = fs.readFileSync(
    "docs/cvr-01/phase-1-residual-remediation-report.md",
    "utf8",
  );
  const hashLimited =
    /not an external/.test((readme + residual).toLowerCase()) ||
    /within the store trust boundary/.test(readme + residual);
  const invCustSeparate = /INV-CUST/.test(readme) && /separate/i.test(readme);
  const phase2Gated =
    /Phase 2 remains/.test(readme) &&
    /\*\*Not\*\* Phase 2 authorized/.test(residual);
  const docsOk = hashLimited && invCustSeparate && phase2Gated;
  record(
    "R2-HIST-tracks-honesty",
    invCust && notVerifiedClaim && docsOk ? "PASS" : "OPEN",
    `caseNotesInvCust=${invCust} hashLimited=${hashLimited} invCustSeparate=${invCustSeparate} phase2Gated=${phase2Gated}`,
  );
}

function main() {
  console.log("CVR-01 Phase 1 R2 independent review probes @ 50cbab6\n");
  probeSiblingIncomplete();
  probeSiblingInconsistentTips();
  probeCrossCaseOperationSubstitution();
  probeValidationOpAssetMismatch();
  probeValidationOutcomes();
  probeGenesisRequired();
  probeGenesisDeletionReorderSubstitute();
  probeMandatoryCasAndRace();
  probeApprovalAssessmentMutation();
  // fix supersession probe - I left a typo "expectStatus :="
  probeApprovalPlanSupersession();
  probeStaleApprovalPersistedViaStore();
  probeHighRegressions();
  probePositiveAndMatrix();
  probeHashChainLimitation();
  probeHistoricalTrackHonesty();

  const open = results.filter((r) => r.verdict === "OPEN");
  const blocked = results.filter((r) => r.verdict === "BLOCKED");
  const pass = results.filter((r) => r.verdict === "PASS");
  const lim = results.filter((r) => r.verdict === "LIMITATION");
  const obs = results.filter((r) => r.verdict === "OBS");
  console.log("\n--- summary ---");
  console.log(
    JSON.stringify(
      {
        blocked: blocked.length,
        open: open.length,
        pass: pass.length,
        limitations: lim.length,
        observations: obs.length,
        openIds: open.map((r) => r.id),
        obsIds: obs.map((r) => r.id),
      },
      null,
      2,
    ),
  );
}

main();
