import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_DISCOVERY_LEAF_EXTRACT_INVENTORY_CUSTODY,
  CRI_TRANSFORM_DISCOVERY_LEAF_INVENTORY_CUSTODY_SLICE,
  INVENTORY_CUSTODY_KIND,
  mintInventoryCustodyReceiptForArtifact,
  verifyInventoryCustodyReceipt,
  resetInventoryCustodyKeyForTests,
  setInventoryCustodyKeyForTests,
} from "../../../capabilities/discovery";
import {
  INVENTORY_CUSTODY_KIND as kindFromDiscovery,
  mintInventoryCustodyReceiptForArtifact as mintFromDiscovery,
  verifyInventoryCustodyReceipt as verifyFromDiscovery,
} from "../../../discovery/inventory-custody";
import {
  INVENTORY_CUSTODY_KIND as kindFromLeaf,
  mintInventoryCustodyReceiptForArtifact as mintFromLeaf,
  verifyInventoryCustodyReceipt as verifyFromLeaf,
} from "../../../capabilities/discovery/inventory-custody";
import {
  CRI_TRANSFORM_DISCOVERY_LEAF_INVENTORY_CUSTODY_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_DISCOVERY_LEAF_INVENTORY_CUSTODY_SLICE, () => {
  it("records a reversible discovery inventory-custody leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_DISCOVERY_LEAF_INVENTORY_CUSTODY_SLICE).toBe(
      fromScanner,
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_INVENTORY_CUSTODY.moduleId).toBe(
      "inventory-custody",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_INVENTORY_CUSTODY.fromPath).toBe(
      "discovery/inventory-custody.ts",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_INVENTORY_CUSTODY.toPath).toBe(
      "capabilities/discovery/inventory-custody.ts",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_INVENTORY_CUSTODY.status).toBe(
      "LEAF_EXTRACT",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_INVENTORY_CUSTODY.movesPerformed).toBe(
      true,
    );
    expect(
      CRI_DISCOVERY_LEAF_EXTRACT_INVENTORY_CUSTODY.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_INVENTORY_CUSTODY.massMove).toBe(false);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_INVENTORY_CUSTODY.reversible).toBe(true);
    expect(
      CRI_DISCOVERY_LEAF_EXTRACT_INVENTORY_CUSTODY.mergesDualInventory,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/discovery and keeps discovery path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/discovery/inventory-custody.ts",
    );
    const oldPath = path.join(process.cwd(), "discovery/inventory-custody.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function mintInventoryCustodyReceiptForArtifact/);
    expect(leafSrc).toMatch(/forged inventory|contentFingerprint/i);
    expect(oldSrc).not.toMatch(
      /export function mintInventoryCustodyReceiptForArtifact/,
    );
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/discovery\/inventory-custody["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and INV-CUST honesty", () => {
    expect(INVENTORY_CUSTODY_KIND).toBe(kindFromDiscovery);
    expect(INVENTORY_CUSTODY_KIND).toBe(kindFromLeaf);
    expect(mintInventoryCustodyReceiptForArtifact).toBe(mintFromDiscovery);
    expect(mintInventoryCustodyReceiptForArtifact).toBe(mintFromLeaf);
    expect(verifyInventoryCustodyReceipt).toBe(verifyFromDiscovery);
    expect(verifyInventoryCustodyReceipt).toBe(verifyFromLeaf);

    resetInventoryCustodyKeyForTests();
    setInventoryCustodyKeyForTests(
      Buffer.alloc(32, 7).toString("base64"),
    );
    const sourcePath = path.join(process.cwd(), "package.json");
    const receipt = mintInventoryCustodyReceiptForArtifact(sourcePath);
    expect(receipt.kind).toBe(INVENTORY_CUSTODY_KIND);
    expect(receipt.contentSha256).toHaveLength(64);
    const ok = verifyInventoryCustodyReceipt(receipt, {
      sourcePath,
      contentSha256: receipt.contentSha256,
    });
    expect(ok.ok).toBe(true);
    const forged = verifyInventoryCustodyReceipt(receipt, {
      sourcePath,
      contentSha256: "0".repeat(64),
    });
    expect(forged.ok).toBe(false);
    resetInventoryCustodyKeyForTests();
  });

  it("records discovery→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B39 tip was 468; later discovery leaf extracts may add more edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(468);
    const discCap = result.edgeCounts.find(
      (e) => e.from === "discovery" && e.to === "capabilities",
    );
    expect(discCap?.count).toBeGreaterThanOrEqual(8);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
