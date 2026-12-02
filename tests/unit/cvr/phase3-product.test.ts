/**
 * CVR-01 Phase 3 product behavior — org match / exposure / risk.
 */
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { beforeEach, describe, expect, it } from "vitest";
import { CvrCaseService, CvrCaseStore } from "../../../cvr";
import { runResearchPipeline } from "../../../cvr/research/pipeline";
import { matchOrganizationalAssets } from "../../../cvr/organizational-exposure/match";
import { determineExposures } from "../../../cvr/exposure/determine";
import { prioritizeRisks } from "../../../cvr/exposure/risk";
import { runPhase3ExposurePipeline } from "../../../cvr/exposure/pipeline";
import { runSyntheticPhase3Demo } from "../../../cvr/exposure/demo";
import { assertOrgAuthoritativeConfirmedAllowed } from "../../../cvr/exposure/trust-gate";
import type { OrgAssetInput } from "../../../cvr/organizational-exposure/types";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function tmpService(): CvrCaseService {
  const dir = mkdtempSync(path.join(tmpdir(), "cvr-p3-"));
  return new CvrCaseService(new CvrCaseStore(dir));
}

async function seededCaseWithScope(service: CvrCaseService) {
  const agg = service.createCase({
    label: "phase3-unit",
    synthetic: true,
    seed: "p3-unit-case",
  });
  const store = service.store;
  const research = runResearchPipeline(service, store, {
    caseId: agg.case.caseId,
    artifact: {
      artifactPath: "tests/fixtures/cvr-phase2/sensational-pq-break.json",
      sourceId: "src-cvr-synthetic",
      title: "FICTIONAL phase3 unit",
      publishedAt: "2026-01-15T00:00:00.000Z",
      seed: "p3-unit-disc",
    },
    repoRoot: REPO,
    assessmentSeed: "p3-unit-ra",
    scopeSeed: "p3-unit-scope",
  });
  const scope = research.scopes[0]?.scope;
  if (!scope) throw new Error("missing scope");
  service.transition(agg.case.caseId, "UNDER_ASSESSMENT", "unit");
  return { caseId: agg.case.caseId, scopeId: scope.scopeId, scope };
}

describe("CVR-01 Phase 3 product slice", () => {
  let service: CvrCaseService;

  beforeEach(() => {
    service = tmpService();
  });

  it("matches synthetic fixtures and blocks integrity-verified inventory", async () => {
    const { caseId, scopeId } = await seededCaseWithScope(service);
    const assets: OrgAssetInput[] = [
      {
        assetId: "syn-512",
        algorithmFamily: "ML-KEM",
        parameterSet: "ML-KEM-512",
        inventoryTrust: "SYNTHETIC_FIXTURE",
        criticality: "high",
      },
      {
        assetId: "integrity-blocked",
        algorithmFamily: "ML-KEM",
        parameterSet: "ML-KEM-512",
        inventoryTrust: "INTEGRITY_VERIFIED",
        criticality: "critical",
      },
    ];
    const result = matchOrganizationalAssets(service, {
      caseId,
      scopeId,
      assets,
    });
    expect(result.matches.length).toBeGreaterThanOrEqual(1);
    expect(result.matches.every((m) => m.orgAuthoritative === false)).toBe(true);
    expect(result.blockedIntegrityTrustedAttempts).toBe(1);
    expect(result.trustClass).toBe("LAB_SYNTHETIC_EXPLICITLY_UNTRUSTED");
  });

  it("never elevates family-only matches to CONFIRMED_AFFECTED", async () => {
    const { caseId, scopeId } = await seededCaseWithScope(service);
    const result = matchOrganizationalAssets(service, {
      caseId,
      scopeId,
      assets: [
        {
          assetId: "family-only",
          algorithmFamily: "ML-KEM",
          parameterSet: "ML-KEM-1024",
          inventoryTrust: "EXPLICITLY_UNTRUSTED",
        },
      ],
    });
    expect(result.matches[0]?.matchQuality).toMatch(/PARTIAL_PARAMS|FAMILY_ONLY/);
    const exposures = determineExposures(service, {
      caseId,
      matches: result.matches,
      persist: false,
    });
    expect(
      exposures.exposures.every((e) => e.exposureState !== "CONFIRMED_AFFECTED"),
    ).toBe(true);
    expect(exposures.exposures.every((e) => e.orgAuthoritative === false)).toBe(
      true,
    );
  });

  it("refuses org-authoritative CONFIRMED under CRI-00 hold", () => {
    expect(() =>
      assertOrgAuthoritativeConfirmedAllowed(true, "CONFIRMED_AFFECTED"),
    ).toThrow(/BLOCKED_BY_CRI_00_EXTERNAL_HOLD/);
  });

  it("persists exposures/risks and advances to EXPOSURE_ASSESSED", async () => {
    const { caseId, scopeId } = await seededCaseWithScope(service);
    const pipeline = runPhase3ExposurePipeline(service, {
      caseId,
      scopeId,
      assets: [
        {
          assetId: "lab-exact",
          algorithmFamily: "ML-KEM",
          parameterSet: "ML-KEM-512",
          inventoryTrust: "SYNTHETIC_FIXTURE",
          criticality: "high",
          internetAccessible: true,
        },
      ],
      persist: true,
      advanceCaseState: true,
      seedPrefix: "p3-persist",
    });
    expect(pipeline.organizationalAlertAuthoritative).toBe(false);
    expect(pipeline.exposures.persistedIds.length).toBeGreaterThan(0);
    expect(pipeline.risks.persistedIds.length).toBeGreaterThan(0);
    expect(pipeline.caseState).toBe("EXPOSURE_ASSESSED");
    const agg = service.getCase(caseId);
    expect(Object.keys(agg.exposures).length).toBeGreaterThan(0);
    expect(Object.keys(agg.risks).length).toBeGreaterThan(0);
  });

  it("risk priority is independent of confidence and never auto-migrates", async () => {
    const { caseId, scopeId } = await seededCaseWithScope(service);
    const match = matchOrganizationalAssets(service, {
      caseId,
      scopeId,
      assets: [
        {
          assetId: "prio",
          algorithmFamily: "ML-KEM",
          parameterSet: "ML-KEM-512",
          inventoryTrust: "SYNTHETIC_FIXTURE",
          criticality: "critical",
          internetAccessible: true,
          dataSensitivity: "high",
        },
      ],
    });
    const exposures = determineExposures(service, {
      caseId,
      matches: match.matches,
      persist: true,
      seedPrefix: "p3-prio-exp",
    });
    const risks = prioritizeRisks(service, {
      caseId,
      exposures: exposures.exposures,
      assets: [
        {
          assetId: "prio",
          inventoryTrust: "SYNTHETIC_FIXTURE",
          criticality: "critical",
          internetAccessible: true,
          dataSensitivity: "high",
        },
      ],
      persist: true,
      seedPrefix: "p3-prio-risk",
    });
    expect(risks.notes.some((n) => /never triggers migration/i.test(n))).toBe(
      true,
    );
    expect(risks.risks[0]?.explanation.some((e) => /ACCEPTED_RISK/i.test(e))).toBe(
      true,
    );
  });

  it("synthetic demo is non-authoritative and blocks integrity-trusted asset", () => {
    const demo = runSyntheticPhase3Demo({
      repoRoot: REPO,
      storeRoot: mkdtempSync(path.join(tmpdir(), "cvr-p3-demo-")),
    });
    expect(demo.authorizationStatus).toBe("PHASE_3_AUTHORIZED");
    expect(demo.organizationalAlertAuthoritative).toBe(false);
    expect(demo.cri00Tracking).toBe("EXTERNAL_HOLD");
    expect(demo.blockedIntegrityTrustedAttempts).toBeGreaterThanOrEqual(1);
    expect(demo.matchCount).toBeGreaterThan(0);
    expect(demo.summary.some((s) => /NOT self-approved/i.test(s))).toBe(true);
  });
});
