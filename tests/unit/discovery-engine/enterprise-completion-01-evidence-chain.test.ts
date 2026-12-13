/**
 * CRI-ENTERPRISE-COMPLETION-01 — evidence-chain golden + fail-closed negatives.
 */
import { describe, expect, it } from "vitest";
import path from "node:path";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import {
  runDiscovery,
  buildSyntheticEvidenceChain,
  assertEvidenceChainRefuseCrossModelMerge,
  assertLabExposureHonesty,
  evidenceChainFailClosedReasons,
  AUTHORIZE_RI_RISK_ANNOTATION_FEED,
  createModelAAssetRef,
  createModelBAssetRef,
  inventoryAssetIdsEqual,
  refuseCrossModelMerge,
} from "../../../discovery";
import { claimsFleetCutoverOrExit5MetInvent } from "../../../core/security-assessment/maturity-exit-claims";

const LAB = path.resolve("examples/discovery-lab");
const REPO = path.resolve(".");

describe("CRI-ENTERPRISE-COMPLETION-01 evidence chain", () => {
  it("survives Model-B assetId → CBOM (XML RT) → RI → lab exposure", async () => {
    const storeRoot = mkdtempSync(path.join(tmpdir(), "ec01-chain-"));
    const inventory = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["certificates", "source-code", "ssh", "tls-config"],
    });
    expect(inventory.assets.some((a) => a.assetType === "certificate")).toBe(
      true,
    );

    // Bind RI with authorize before chain (chain calls bind with YES by default).
    void storeRoot;
    void REPO;

    const chain = buildSyntheticEvidenceChain(inventory, {
      authorizeRiskAnnotationFeed: AUTHORIZE_RI_RISK_ANNOTATION_FEED,
      rootPath: LAB,
      repoRoot: REPO,
      storeRoot,
    });

    expect(chain.chainId).toBe("CRI-ENTERPRISE-COMPLETION-01-EVIDENCE-CHAIN");
    expect(chain.promotesToConfirmed).toBe(false);
    expect(chain.mergesDualInventory).toBe(false);
    expect(chain.correlation.assetId).toBe(chain.subject.assetId);
    expect(chain.correlation.bomRef).toBe(
      `pqcmigrate:discovery:${chain.subject.assetId}`,
    );
    expect(chain.correlation.assetIdProperty).toBe(chain.subject.assetId);

    const component = chain.cbom.components.find(
      (c) => c["bom-ref"] === chain.correlation.bomRef,
    );
    expect(
      component?.properties?.some(
        (p) =>
          p.name === "pqcmigrate:assetId" && p.value === chain.subject.assetId,
      ),
    ).toBe(true);

    const rt = chain.cbomAfterXmlRt.components.find(
      (c) => c["bom-ref"] === chain.correlation.bomRef,
    );
    expect(
      rt?.properties?.some(
        (p) =>
          p.name === "pqcmigrate:assetId" && p.value === chain.subject.assetId,
      ),
    ).toBe(true);

    expect(chain.ri.promotesToConfirmed).toBe(false);
    expect(chain.ri.continuousIngestionReady).toBe(false);
    expect(chain.ri.organizationalConfirmed).toBe(false);

    assertLabExposureHonesty(chain.labExposure);
    expect(chain.labExposure.ownership).toBe("OWNER_UNKNOWN");
    expect(chain.labExposure.acceptedRisk).toBe(false);
    for (const note of chain.labExposure.notes) {
      expect(claimsFleetCutoverOrExit5MetInvent(note)).toBe(false);
    }

    assertEvidenceChainRefuseCrossModelMerge(chain.subject.assetId);
    const a = createModelAAssetRef(chain.subject.assetId);
    const b = createModelBAssetRef(chain.subject.assetId);
    expect(inventoryAssetIdsEqual(a, b)).toBe(false);
    expect(() => refuseCrossModelMerge(a, b)).toThrow(/ADR 0002/);
  });

  it("fail-closes invent / missing authz / tamper reasons", () => {
    const reasons = evidenceChainFailClosedReasons({
      missingAuthz: true,
      inventConfirmed: true,
      inventReady: true,
      inventOwnership: true,
      familyOnlyPromotes: true,
      tamperedAssetIdProperty: true,
    });
    expect(reasons.length).toBe(6);
    expect(reasons.join(" ")).toMatch(/CONFIRMED invent/i);
    expect(reasons.join(" ")).toMatch(/READY invent/i);
    expect(reasons.join(" ")).toMatch(/OWNER invent/i);
    expect(reasons.join(" ")).toMatch(/tampered/i);
  });

  it("rejects invented CONFIRMED on lab exposure", () => {
    expect(() =>
      assertLabExposureHonesty({
        schema: "cri-lab-exposure-1.0.0",
        assetId: "x",
        bomRef: "pqcmigrate:discovery:x",
        trustClass: "lab_synthetic",
        ownership: "OWNER_UNKNOWN",
        acceptedRisk: false,
        promotesToConfirmed: true as unknown as false,
        continuousIngestionReady: false,
        organizationalConfirmed: false,
        notes: [],
      }),
    ).toThrow(/promotesToConfirmed/);
  });
});
