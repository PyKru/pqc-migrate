/**
 * Emergency CVR acceptance — Anthropic announcement exercise.
 * Does not claim any real algorithm is broken.
 */
import { describe, expect, it } from "vitest";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promises as fs } from "node:fs";
import {
  createLocalFixtureAdapter,
  runEmergencyCvr,
  strategyRejectsUniversalHybrid,
  roleClassForFinding,
  selectTransitionStrategies,
  getPrimitive,
  type CryptographicFinding,
} from "../../../intelligence";
import type { CryptographicAsset } from "../../../discovery/types";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const LAB = "examples/cvr-lab";

async function loadAssets(): Promise<CryptographicAsset[]> {
  const raw = JSON.parse(
    await fs.readFile(
      path.join(ROOT, LAB, "inventory/announcement-response-estate.json"),
      "utf8",
    ),
  ) as { assets: CryptographicAsset[] };
  return raw.assets;
}

describe("Emergency CVR — Anthropic announcement exercise", () => {
  it("preserves secondary sources without elevating them to verified claims", async () => {
    const assets = await loadAssets();
    const adapter = createLocalFixtureAdapter({
      repoRoot: ROOT,
      localRootsOverride: [`${LAB}/research-secondary`],
    });
    const result = await runEmergencyCvr({
      adapters: [adapter],
      assets,
      exerciseLabel: "Anthropic announcement — secondary-only intake",
      runId: "cvr-secondary-1",
      startedAt: "2026-11-30T00:00:00.000Z",
      finishedAt: "2026-11-30T00:00:01.000Z",
      synthetic: true,
    });

    expect(result.preservedSources.length).toBeGreaterThanOrEqual(3);
    expect(
      result.preservedSources.every(
        (s) =>
          s.intakeDisposition === "preserved-secondary-no-claim" ||
          s.intakeDisposition === "preserved-context-only",
      ),
    ).toBe(true);
    expect(result.claimVerifications.length).toBe(0);
    expect(result.skippedDocuments.length).toBeGreaterThanOrEqual(3);
    expect(result.intelligence.findings.length).toBe(0);
    expect(result.assuranceBoundaries.invCustStatus).toBe(
      "IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION",
    );
    expect(result.assuranceBoundaries.e2eExposureVerdict).toBe(
      "VERIFIED_WITH_LIMITATIONS",
    );
  });

  it("HAWK prior context uses signature strategy — never hybrid KEM as the fix", async () => {
    const assets = await loadAssets();
    const adapter = createLocalFixtureAdapter({
      repoRoot: ROOT,
      localRootsOverride: [`${LAB}/research-hawk`],
    });
    const result = await runEmergencyCvr({
      adapters: [adapter],
      assets,
      exerciseLabel: "Anthropic announcement — HAWK prior context",
      runId: "cvr-hawk-1",
      startedAt: "2026-11-30T00:00:00.000Z",
      finishedAt: "2026-11-30T00:00:01.000Z",
      synthetic: true,
    });

    expect(getPrimitive("prim-hawk")?.primitiveType).toBe("signature");
    expect(result.claimVerifications.length).toBe(1);
    expect(result.claimVerifications[0]!.roleClass).toBe("signature");
    expect(
      result.claimVerifications[0]!.excludesAsConfirmedSubject.some((x) =>
        /RSA-2048/i.test(x),
      ),
    ).toBe(true);

    const strat = result.strategies[0]!;
    expect(strat.roleClass).toBe("signature");
    expect(strat.kind).not.toBe("hybrid-kem-while-investigating");
    expect(strategyRejectsUniversalHybrid(strat)).toBe(true);
    expect(strat.prohibitions.some((p) => /hybrid KEM does not/i.test(p))).toBe(
      true,
    );

    const rsaHit = result.exposureMap.find(
      (e) => e.assetId === "asset-tls-rsa2048-edge",
    );
    expect(rsaHit === undefined || rsaHit.state !== "CONFIRMED_AFFECTED").toBe(
      true,
    );

    expect(result.migrationIntents.every((m) => m.autoExecute === false)).toBe(
      true,
    );
    expect(result.stages.map((s) => s.stage)).toEqual([
      "intelligence-intake",
      "cryptographic-claim-verification",
      "enterprise-exposure-mapping",
      "risk-and-migration-planning",
      "hybrid-and-replacement-strategy",
      "controlled-migration",
      "independent-validation-and-reassessment",
    ]);
  });

  it("PQ KEM scenario may consider hybrid KEM while investigating — still not universal", async () => {
    const assets = await loadAssets();
    const adapter = createLocalFixtureAdapter({
      repoRoot: ROOT,
      localRootsOverride: [`${LAB}/research-kem`],
    });
    const result = await runEmergencyCvr({
      adapters: [adapter],
      assets,
      exerciseLabel: "Anthropic announcement — synthetic KEM path",
      runId: "cvr-kem-1",
      startedAt: "2026-11-30T00:00:00.000Z",
      finishedAt: "2026-11-30T00:00:01.000Z",
      synthetic: true,
    });

    expect(result.claimVerifications[0]!.roleClass).toBe("kem");
    const strat = result.strategies[0]!;
    expect([
      "hybrid-kem-while-investigating",
      "expert-review-before-change",
      "replace-kem",
    ]).toContain(strat.kind);
    expect(strat.prohibitions.some((p) => /universal fix/i.test(p))).toBe(true);
    expect(strat.kind).not.toBe("replace-signature");
  });

  it("full announcement pack: secondary + HAWK + KEM scenario compose without RSA auto-break", async () => {
    const assets = await loadAssets();
    const adapter = createLocalFixtureAdapter({
      repoRoot: ROOT,
      localRootsOverride: [`${LAB}/research`],
    });
    const result = await runEmergencyCvr({
      adapters: [adapter],
      assets,
      exerciseLabel: "Anthropic announcement — full CVR exercise",
      runId: "cvr-full-1",
      startedAt: "2026-11-30T00:00:00.000Z",
      finishedAt: "2026-11-30T00:00:02.000Z",
      synthetic: true,
    });

    expect(result.preservedSources.length).toBeGreaterThanOrEqual(5);
    expect(result.skippedDocuments.length).toBeGreaterThanOrEqual(3);
    expect(
      result.claimVerifications.every(
        (c) => c.findingId !== "rsa2048-rumor-must-not-confirm",
      ),
    ).toBe(true);
    expect(
      result.exposureMap.every(
        (e) =>
          !(
            e.assetId === "asset-tls-rsa2048-edge" &&
            e.state === "CONFIRMED_AFFECTED"
          ),
      ),
    ).toBe(true);
    expect(
      result.strategies.some((s) => s.roleClass === "signature") &&
        result.strategies.some((s) => s.roleClass === "kem"),
    ).toBe(true);
    expect(
      result.executiveBrief.some((l) => /VERIFIED_WITH_LIMITATIONS/.test(l)),
    ).toBe(true);
    expect(result.limitations.some((l) => /INV-CUST/.test(l))).toBe(true);
  });

  it("strategy unit: signature finding never selects hybrid-kem-while-investigating", () => {
    const finding: CryptographicFinding = {
      id: "f-sig",
      title: "HAWK cryptanalysis",
      summary: "signature candidate",
      sourceReferences: [],
      findingType: "mathematical-cryptanalysis",
      attackModel: {
        classicalAttacker: true,
        quantumAttacker: false,
        passive: true,
        active: false,
        offline: true,
        online: false,
        asymptotic: true,
        concrete: false,
        demonstrated: false,
        complexityNotes: [],
      },
      securityImpact: "candidate",
      relationships: [
        {
          strength: "MAY_AFFECT",
          targetKind: "primitive",
          targetId: "prim-hawk",
          rationale: "HAWK",
          evidenceRefs: ["t"],
        },
      ],
      applicabilityConditions: [],
      status: "CLAIM_EXTRACTED",
      confidence: { level: "medium", rationale: ["t"] },
      knowledgeBaseVersion: "kb-2026.11.0",
      synthetic: true,
    };
    expect(roleClassForFinding(finding)).toBe("signature");
    const { strategies } = selectTransitionStrategies([finding]);
    expect(strategies[0]!.kind).not.toBe("hybrid-kem-while-investigating");
    expect(strategyRejectsUniversalHybrid(strategies[0]!)).toBe(true);
  });
});
