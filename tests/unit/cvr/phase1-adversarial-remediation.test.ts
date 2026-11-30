/**
 * CVR-01 Phase 1 remediation — adversarial attacks CVR-P1-01..14.
 * Positive controls included for legitimate closure paths.
 */
import { describe, expect, it, beforeEach } from "vitest";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  symlinkSync,
  writeFileSync,
  unlinkSync,
  renameSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import {
  CvrCaseService,
  CvrCaseStore,
  canTransition,
  allowedTransitions,
  CVR_CASE_STATES,
  newCvrId,
  verifyHistoryChain,
  appendHistoryEntry,
  assertAggregateInvariants,
  type CvrCaseAggregate,
  type CvrCaseState,
} from "../../../cvr";

function tmpStore(): CvrCaseStore {
  const dir = mkdtempSync(path.join(tmpdir(), "cvr-adv-"));
  return new CvrCaseStore(dir);
}

/** Seed a case with disclosure→claim→scope→exposure→rec→plan→op graph. */
function seedBoundGraph(
  svc: CvrCaseService,
  seed: string,
): {
  caseId: string;
  disclosureId: string;
  claimId: string;
  claim2Id: string;
  scopeId: string;
  scope2Id: string;
  expId: string;
  recId: string;
  planId: string;
  opId: string;
} {
  const { case: c } = svc.createCase({ label: seed, synthetic: true, seed });
  const { disclosure } = svc.ingestDisclosure(c.caseId, {
    sourceId: "s",
    sourceType: "synthetic",
    title: "t",
    publisher: "p",
    content: `body-${seed}`,
    seed: `${seed}-d`,
  });
  const claimId = newCvrId("claim", { seed: `${seed}-c1` });
  const claim2Id = newCvrId("claim", { seed: `${seed}-c2` });
  svc.addClaim(c.caseId, {
    claimId,
    disclosureId: disclosure.disclosureId,
    claimType: "parameter-set-weakness",
    evidenceReferences: [],
    extractionMethod: "manual",
    expertReviewStatus: "pending",
    confidence: "low",
    limitations: [],
  });
  svc.addClaim(c.caseId, {
    claimId: claim2Id,
    disclosureId: disclosure.disclosureId,
    claimType: "other",
    evidenceReferences: [],
    extractionMethod: "manual",
    expertReviewStatus: "pending",
    confidence: "unknown",
    limitations: [],
  });
  const scopeId = newCvrId("scope", { seed: `${seed}-sc1` });
  const scope2Id = newCvrId("scope", { seed: `${seed}-sc2` });
  svc.addScope(c.caseId, {
    scopeId,
    claimId,
    relationship: "affected",
    evidenceNotes: [],
  });
  svc.addScope(c.caseId, {
    scopeId: scope2Id,
    claimId: claim2Id,
    relationship: "potentially_affected",
    evidenceNotes: [],
  });
  const expId = newCvrId("exposure", { seed: `${seed}-e` });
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
  const recId = newCvrId("recommendation", { seed: `${seed}-r` });
  svc.addRecommendation(c.caseId, {
    recommendationId: recId,
    assetId: "asset-1",
    claimId,
    currentCryptographicConfiguration: "RSA-2048",
    targetCryptographicConfiguration: "ML-KEM-768",
    migrationStrategy: "hybrid-then-cutover",
    compatibilityRequirements: [],
    downgradeConsiderations: [],
    performanceConsiderations: [],
    keyManagementRequirements: [],
    rollbackStrategy: "retain-prior",
    validationRequirements: ["observe runtime"],
    residualRisks: [],
    rationale: ["seed"],
  });
  const planId = newCvrId("plan", { seed: `${seed}-p` });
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
  svc.setPlanApproval(c.caseId, planId, "approved", "operator");
  const opId = newCvrId("operation", { seed: `${seed}-op` });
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
    claim2Id,
    scopeId,
    scope2Id,
    expId,
    recId,
    planId,
    opId,
  };
}

function walkToValidationPending(svc: CvrCaseService, caseId: string): void {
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
    svc.transition(caseId, to, `walk→${to}`);
  }
}

describe("CVR-P1 adversarial remediation", () => {
  let store: CvrCaseStore;
  let svc: CvrCaseService;

  beforeEach(() => {
    store = tmpStore();
    svc = new CvrCaseService(store);
  });

  it("CVR-P1-01: failed validation followed by RESOLVED is blocked", () => {
    const g = seedBoundGraph(svc, "p101");
    walkToValidationPending(svc, g.caseId);
    svc.addValidation(g.caseId, {
      validationId: newCvrId("validation", { seed: "p101-v" }),
      operationId: g.opId,
      assetId: "asset-1",
      expectedCryptographicState: "ML-KEM-768",
      observedCryptographicState: "RSA-2048",
      evidenceReferences: [],
      artifactIntegrityReferences: [],
      verificationMethod: "lab",
      verifiedAt: "2026-11-30T01:00:00.000Z",
      outcome: "failed",
      residualExposure: "not_migrated",
      limitations: [],
      reassessmentRequired: true,
    });
    expect(() => svc.transition(g.caseId, "RESOLVED", "force")).toThrow(
      /outcome=passed|latest validation/,
    );
    expect(svc.getCase(g.caseId).case.state).toBe("VALIDATION_PENDING");
  });

  it("CVR-P1-02: missing validation followed by RESOLVED is blocked", () => {
    const g = seedBoundGraph(svc, "p102");
    walkToValidationPending(svc, g.caseId);
    expect(() => svc.transition(g.caseId, "RESOLVED", "no val")).toThrow(
      /validation for every operation|outcome=passed/,
    );
  });

  it("CVR-P1-03: direct store.save() with forged terminal state is rejected", () => {
    const g = seedBoundGraph(svc, "p103");
    walkToValidationPending(svc, g.caseId);
    const env = store.loadEnvelope(g.caseId);
    const forged = JSON.parse(JSON.stringify(env.aggregate)) as CvrCaseAggregate;
    forged.case.state = "RESOLVED";
    const prior = forged.history[forged.history.length - 1]!;
    forged.history.push(
      appendHistoryEntry({
        caseId: g.caseId,
        sequence: prior.sequence + 1,
        kind: "state_transition",
        summary: "forged",
        payload: {
          from: "VALIDATION_PENDING",
          to: "RESOLVED",
          reason: "forge",
        },
        prior,
        seed: "p103-forge",
      }),
    );
    expect(() =>
      store.save(forged, { expectedRevision: env.manifest.revision }),
    ).toThrow(/validation for every operation|outcome=passed/);
  });

  it("CVR-P1-04: residual-risk closure with missing/stale approval is blocked", () => {
    const g = seedBoundGraph(svc, "p104");
    walkToValidationPending(svc, g.caseId);
    // Missing acceptance
    expect(() =>
      svc.transition(g.caseId, "CLOSED_WITH_RESIDUAL_RISK", "no accept"),
    ).toThrow(/residualRiskAcceptance/);

    // Accept against approved plan, then invalidate via supersession
    svc.acceptResidualRisk(g.caseId, {
      acceptedBy: "operator",
      rationale: "accept residual",
      planId: g.planId,
    });
    const plan2 = newCvrId("plan", { seed: "p104-p2" });
    svc.supersedePlan(g.caseId, g.planId, {
      responsePlanId: plan2,
      disclosureId: g.disclosureId,
      claimIds: [g.claimId],
      affectedAssetIds: ["asset-1"],
      recommendationIds: [g.recId],
      planVersion: 2,
      createdAt: "2026-11-30T02:00:00.000Z",
      approvalStatus: "none",
      residualRisks: ["changed"],
    });
    expect(svc.getCase(g.caseId).plans[g.planId]!.approvalStatus).toBe(
      "invalidated",
    );
    expect(() =>
      svc.transition(g.caseId, "CLOSED_WITH_RESIDUAL_RISK", "stale"),
    ).toThrow(/currently approved plan/);
  });

  it("CVR-P1-05: approval for a different plan/assessment cannot close residual risk", () => {
    const g = seedBoundGraph(svc, "p105");
    const foreignPlan = newCvrId("plan", { seed: "p105-foreign" });
    expect(() =>
      svc.acceptResidualRisk(g.caseId, {
        acceptedBy: "operator",
        rationale: "wrong plan",
        planId: foreignPlan,
      }),
    ).toThrow(/plan missing/);
  });

  it("CVR-P1-06: symlink substitution of root or case directory is refused", () => {
    const base = mkdtempSync(path.join(tmpdir(), "cvr-sym-"));
    const realRoot = path.join(base, "real-root");
    mkdirSync(realRoot, { recursive: true });
    const linkRoot = path.join(base, "link-root");
    symlinkSync(realRoot, linkRoot);
    expect(() => new CvrCaseStore(linkRoot)).toThrow(/symlink|path safety/i);

    // Case directory replaced by symlink after create
    const store2 = new CvrCaseStore(path.join(base, "ok-root"));
    const svc2 = new CvrCaseService(store2);
    const { case: c } = svc2.createCase({ label: "sym", seed: "p106" });
    const caseDir = store2.caseDir(c.caseId);
    const decoy = path.join(base, "decoy-case");
    mkdirSync(decoy, { recursive: true });
    // Move case aside and replace with symlink
    const moved = path.join(base, "moved-case");
    renameSync(caseDir, moved);
    symlinkSync(decoy, caseDir);
    expect(() => svc2.getCase(c.caseId)).toThrow(/symlink|path safety|CORRUPT/i);
  });

  it("CVR-P1-07: two writers from same revision cannot both commit", () => {
    const g = seedBoundGraph(svc, "p107");
    const env = store.loadEnvelope(g.caseId);
    const rev = env.manifest.revision;
    const root = store.rootDir;
    const snapshotPath = path.join(root, "race-snapshot.json");
    writeFileSync(
      snapshotPath,
      JSON.stringify({
        caseId: g.caseId,
        expectedRevision: rev,
        aggregate: env.aggregate,
      }),
    );

    const writerScript = path.join(process.cwd(), "scripts/cvr-concurrent-writer.ts");

    const run = (label: string) =>
      spawnSync(
        "npx",
        ["tsx", writerScript, root, snapshotPath, label],
        { encoding: "utf8", cwd: process.cwd(), env: process.env },
      );

    const a = run("writer-a");
    const b = run("writer-b");
    const outs = [a.stdout || "", b.stdout || ""];
    const oks = outs.filter((o) => o.includes("OK")).length;
    const errs = outs.filter((o) => o.includes("ERR:")).length;
    expect(oks).toBe(1);
    expect(errs).toBe(1);
    const final = store.loadEnvelope(g.caseId);
    expect(final.manifest.revision).toBe(rev + 1);
    expect(verifyHistoryChain(final.aggregate.history).ok).toBe(true);
  });

  it("CVR-P1-08: exposure referencing scope of another claim is rejected", () => {
    const g = seedBoundGraph(svc, "p108");
    expect(() =>
      svc.addExposureAssessment(g.caseId, {
        exposureAssessmentId: newCvrId("exposure", { seed: "p108-bad" }),
        claimId: g.claimId,
        assetId: "asset-1",
        findingScopeId: g.scope2Id, // belongs to claim2
        matchingEvidenceIds: [],
        integrityVerificationReferences: [],
        custodyReferences: [],
        exposureState: "UNKNOWN",
        confidence: "unknown",
        rationale: ["bad"],
        assessedAt: "2026-11-30T00:00:00.000Z",
        assessmentVersion: 1,
      }),
    ).toThrow(/belongs to claim/);
  });

  it("CVR-P1-09: cross-case relationship substitution is rejected", () => {
    const a = seedBoundGraph(svc, "p109a");
    const b = seedBoundGraph(svc, "p109b");
    // Try to attach claim from case B's disclosure id into case A via raw store forge
    const env = store.loadEnvelope(a.caseId);
    const forged = JSON.parse(JSON.stringify(env.aggregate)) as CvrCaseAggregate;
    const foreign = svc.getCase(b.caseId).claims[b.claimId]!;
    forged.claims[foreign.claimId] = { ...foreign }; // wrong caseId
    forged.case.claimIds.push(foreign.claimId);
    expect(() =>
      store.save(forged, { expectedRevision: env.manifest.revision }),
    ).toThrow(/CROSS_CASE|belongs to/);
  });

  it("CVR-P1-10: mutual supersession cycle is rejected", () => {
    const g = seedBoundGraph(svc, "p110");
    const e1 = newCvrId("exposure", { seed: "p110-e1" });
    const e2 = newCvrId("exposure", { seed: "p110-e2" });
    svc.addExposureAssessment(g.caseId, {
      exposureAssessmentId: e1,
      claimId: g.claimId,
      assetId: "asset-cycle",
      matchingEvidenceIds: [],
      integrityVerificationReferences: [],
      custodyReferences: [],
      exposureState: "UNKNOWN",
      confidence: "unknown",
      rationale: ["v1"],
      assessedAt: "2026-11-30T00:00:00.000Z",
      assessmentVersion: 1,
    });
    svc.addExposureAssessment(g.caseId, {
      exposureAssessmentId: e2,
      claimId: g.claimId,
      assetId: "asset-cycle",
      matchingEvidenceIds: [],
      integrityVerificationReferences: [],
      custodyReferences: [],
      exposureState: "UNKNOWN",
      confidence: "unknown",
      rationale: ["v2"],
      assessedAt: "2026-11-30T00:00:01.000Z",
      assessmentVersion: 2,
      supersedesAssessmentId: e1,
    });
    // Forge mutual cycle via store
    const env = store.loadEnvelope(g.caseId);
    const forged = JSON.parse(JSON.stringify(env.aggregate)) as CvrCaseAggregate;
    forged.exposures[e1]!.supersedesAssessmentId = e2;
    expect(() =>
      store.save(forged, { expectedRevision: env.manifest.revision }),
    ).toThrow(/cycle/);
  });

  it("CVR-P1-11: reordered/duplicated/deleted/modified history is rejected", () => {
    const g = seedBoundGraph(svc, "p111");
    const env = store.loadEnvelope(g.caseId);
    const base = JSON.parse(JSON.stringify(env.aggregate)) as CvrCaseAggregate;

    // Modified payload without digest update
    const mod = JSON.parse(JSON.stringify(base)) as CvrCaseAggregate;
    mod.history[0]!.payload = { tampered: true };
    expect(() => assertAggregateInvariants(mod)).toThrow();

    // Duplicate entry
    const dup = JSON.parse(JSON.stringify(base)) as CvrCaseAggregate;
    dup.history.push(dup.history[0]!);
    expect(() => assertAggregateInvariants(dup)).toThrow();

    // Reordered
    if (base.history.length >= 2) {
      const re = JSON.parse(JSON.stringify(base)) as CvrCaseAggregate;
      const tmp = re.history[0]!;
      re.history[0] = re.history[1]!;
      re.history[1] = tmp;
      expect(() => assertAggregateInvariants(re)).toThrow();
    }

    // Deleted middle (chain break)
    if (base.history.length >= 3) {
      const del = JSON.parse(JSON.stringify(base)) as CvrCaseAggregate;
      del.history.splice(1, 1);
      expect(() => assertAggregateInvariants(del)).toThrow();
    }
  });

  it("CVR-P1-12: cross-case history-entry substitution is rejected", () => {
    const a = seedBoundGraph(svc, "p112a");
    const b = seedBoundGraph(svc, "p112b");
    const envA = store.loadEnvelope(a.caseId);
    const histB = svc.getCase(b.caseId).history[0]!;
    const forged = JSON.parse(JSON.stringify(envA.aggregate)) as CvrCaseAggregate;
    forged.history[0] = { ...histB };
    expect(() =>
      store.save(forged, { expectedRevision: envA.manifest.revision }),
    ).toThrow(/caseId mismatch|history|CROSS_CASE|sequence|digest/);
  });

  it("CVR-P1-13: crash during commit leaves recoverable store", () => {
    const g = seedBoundGraph(svc, "p113");
    const file = store.caseFile(g.caseId);
    const tmp = `${file}.tmp.crash`;
    writeFileSync(tmp, "{incomplete", "utf8");
    // Leftover temp must not prevent load of committed case
    const loaded = svc.getCase(g.caseId);
    expect(loaded.case.caseId).toBe(g.caseId);
    // Next mutation succeeds
    svc.transition(g.caseId, "UNDER_ASSESSMENT", "after crash");
    expect(svc.getCase(g.caseId).case.state).toBe("UNDER_ASSESSMENT");
    if (existsSync(tmp)) unlinkSync(tmp);

    // Truncated committed file fails closed
    store.unsafeOverwriteRaw(g.caseId, '{"manifest":');
    expect(() => svc.getCase(g.caseId)).toThrow(/invalid JSON|CORRUPT/);
  });

  it("CVR-P1-14: every valid and invalid state-machine edge", () => {
    for (const from of CVR_CASE_STATES) {
      const allowed = new Set(allowedTransitions(from));
      for (const to of CVR_CASE_STATES) {
        const expectOk = allowed.has(to);
        expect(canTransition(from, to)).toBe(expectOk);
      }
      // self-loop forbidden
      expect(canTransition(from, from)).toBe(false);
    }
  });

  it("positive: successful validation allows RESOLVED", () => {
    const g = seedBoundGraph(svc, "pos-res");
    walkToValidationPending(svc, g.caseId);
    svc.addValidation(g.caseId, {
      validationId: newCvrId("validation", { seed: "pos-v" }),
      operationId: g.opId,
      assetId: "asset-1",
      expectedCryptographicState: "ML-KEM-768",
      observedCryptographicState: "ML-KEM-768",
      evidenceReferences: [],
      artifactIntegrityReferences: [],
      verificationMethod: "lab",
      verifiedAt: "2026-11-30T03:00:00.000Z",
      outcome: "passed",
      residualExposure: "none_identified",
      limitations: [],
      reassessmentRequired: false,
    });
    const done = svc.transition(g.caseId, "RESOLVED", "validated");
    expect(done.case.state).toBe("RESOLVED");
  });

  it("positive: residual-risk acceptance with current approval closes", () => {
    const g = seedBoundGraph(svc, "pos-rr");
    walkToValidationPending(svc, g.caseId);
    svc.acceptResidualRisk(g.caseId, {
      acceptedBy: "ciso",
      rationale: "compensating controls",
      planId: g.planId,
    });
    const closed = svc.transition(
      g.caseId,
      "CLOSED_WITH_RESIDUAL_RISK",
      "accepted residual",
    );
    expect(closed.case.state).toBe("CLOSED_WITH_RESIDUAL_RISK");
    expect(closed.case.residualRiskAcceptance?.planId).toBe(g.planId);
  });

  it("history digests bind caseId and sequence", () => {
    const { case: c } = svc.createCase({ label: "hist", seed: "hist-bind" });
    const h0 = svc.getCase(c.caseId).history[0]!;
    expect(h0.caseId).toBe(c.caseId);
    expect(h0.sequence).toBe(1);
    svc.transition(c.caseId, "UNDER_ASSESSMENT", "go");
    const h1 = svc.getCase(c.caseId).history[1]!;
    expect(h1.sequence).toBe(2);
    expect(h1.caseId).toBe(c.caseId);
    expect(verifyHistoryChain(svc.getCase(c.caseId).history).ok).toBe(true);
  });
});
