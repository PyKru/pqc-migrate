import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_DISCOVERY_LEAF_EXTRACT_CLASSIFY,
  CRI_TRANSFORM_DISCOVERY_LEAF_CLASSIFY_SLICE,
  familyOf,
  classifyQuantum,
  applyClassification,
} from "../../../capabilities/discovery";
import {
  familyOf as fromDiscovery,
  classifyQuantum as classifyFromDiscovery,
  applyClassification as applyFromDiscovery,
} from "../../../discovery/classify";
import {
  familyOf as fromLeaf,
  classifyQuantum as classifyFromLeaf,
  applyClassification as applyFromLeaf,
} from "../../../capabilities/discovery/classify";
import {
  CRI_TRANSFORM_DISCOVERY_LEAF_CLASSIFY_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_DISCOVERY_LEAF_CLASSIFY_SLICE, () => {
  it("records a reversible discovery classify leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_DISCOVERY_LEAF_CLASSIFY_SLICE).toBe(fromScanner);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CLASSIFY.moduleId).toBe("classify");
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CLASSIFY.fromPath).toBe(
      "discovery/classify.ts",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CLASSIFY.toPath).toBe(
      "capabilities/discovery/classify.ts",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CLASSIFY.status).toBe("LEAF_EXTRACT");
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CLASSIFY.movesPerformed).toBe(true);
    expect(
      CRI_DISCOVERY_LEAF_EXTRACT_CLASSIFY.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CLASSIFY.massMove).toBe(false);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CLASSIFY.reversible).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CLASSIFY.mergesDualInventory).toBe(false);
  });

  it("hosts SoT under capabilities/discovery and keeps discovery path as thin re-export", () => {
    const leaf = path.join(process.cwd(), "capabilities/discovery/classify.ts");
    const oldPath = path.join(process.cwd(), "discovery/classify.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function familyOf/);
    expect(leafSrc).toMatch(/export function classifyQuantum/);
    expect(leafSrc).toMatch(/export function applyClassification/);
    expect(oldSrc).not.toMatch(/export function familyOf/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/discovery\/classify["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and classification honesty", () => {
    expect(familyOf).toBe(fromDiscovery);
    expect(familyOf).toBe(fromLeaf);
    expect(classifyQuantum).toBe(classifyFromDiscovery);
    expect(classifyQuantum).toBe(classifyFromLeaf);
    expect(applyClassification).toBe(applyFromDiscovery);
    expect(applyClassification).toBe(applyFromLeaf);

    expect(familyOf("ML-KEM-768")).toBe("ML-KEM");
    expect(familyOf("RSA-2048")).toBe("RSA");

    const vulnerable = classifyQuantum({
      algorithm: "RSA",
      roles: ["tls"],
      observationKind: "DIRECTLY_OBSERVED",
    });
    expect(vulnerable.classification).toBe("QUANTUM_VULNERABLE");
    expect(vulnerable.migrationPriority).toBeGreaterThanOrEqual(70);

    const weak = classifyQuantum({
      algorithm: "RSA",
      roles: ["unknown"],
      observationKind: "UNKNOWN",
      detectionCategory: "COMMENT_MATCH",
    });
    expect(weak.classification).toBe("UNKNOWN");
    expect(weak.migrationPriority).toBe(5);

    const applied = applyClassification({
      algorithm: "ML-DSA-65",
      algorithmFamily: undefined,
      roles: ["digital-signature"],
      observationKind: "DIRECTLY_OBSERVED",
      quantumClassification: "UNKNOWN",
      migrationPriority: 0,
      classificationReasons: [],
    });
    expect(applied.quantumClassification).toBe("QUANTUM_RESISTANT");
    expect(applied.algorithmFamily).toBe("ML-DSA");
  });

  it("records discovery→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B35 tip was 456; later discovery leaf extracts may add more edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(456);
    const discCap = result.edgeCounts.find(
      (e) => e.from === "discovery" && e.to === "capabilities",
    );
    expect(discCap?.count).toBeGreaterThanOrEqual(4);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
