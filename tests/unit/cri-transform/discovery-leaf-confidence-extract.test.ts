import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_DISCOVERY_LEAF_EXTRACT_CONFIDENCE,
  CRI_TRANSFORM_DISCOVERY_LEAF_CONFIDENCE_SLICE,
  calibrateConfidence,
  confidenceNotes,
} from "../../../capabilities/discovery";
import {
  calibrateConfidence as fromDiscovery,
  confidenceNotes as notesFromDiscovery,
} from "../../../discovery/confidence";
import {
  calibrateConfidence as fromLeaf,
  confidenceNotes as notesFromLeaf,
} from "../../../capabilities/discovery/confidence";
import {
  CRI_TRANSFORM_DISCOVERY_LEAF_CONFIDENCE_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_DISCOVERY_LEAF_CONFIDENCE_SLICE, () => {
  it("records a reversible discovery confidence leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_DISCOVERY_LEAF_CONFIDENCE_SLICE).toBe(fromScanner);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CONFIDENCE.moduleId).toBe("confidence");
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CONFIDENCE.fromPath).toBe(
      "discovery/confidence.ts",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CONFIDENCE.toPath).toBe(
      "capabilities/discovery/confidence.ts",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CONFIDENCE.status).toBe("LEAF_EXTRACT");
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CONFIDENCE.movesPerformed).toBe(true);
    expect(
      CRI_DISCOVERY_LEAF_EXTRACT_CONFIDENCE.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CONFIDENCE.massMove).toBe(false);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CONFIDENCE.reversible).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CONFIDENCE.mergesDualInventory).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/discovery and keeps discovery path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/discovery/confidence.ts",
    );
    const oldPath = path.join(process.cwd(), "discovery/confidence.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function calibrateConfidence/);
    expect(leafSrc).toMatch(/ordinal evidence band/);
    expect(oldSrc).not.toMatch(/export function calibrateConfidence/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/discovery\/confidence["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and ordinal-band honesty", () => {
    expect(calibrateConfidence).toBe(fromDiscovery);
    expect(calibrateConfidence).toBe(fromLeaf);
    expect(confidenceNotes).toBe(notesFromDiscovery);
    expect(confidenceNotes).toBe(notesFromLeaf);

    const cal = calibrateConfidence({
      collectorId: "certificates",
      observationKind: "DIRECTLY_OBSERVED",
    });
    expect(cal.band).toBe("direct-x509-parse");
    expect(cal.confidence).toBe(0.95);
    expect(cal.nonClaims.join(" ")).toMatch(/not a calibrated probability/);
    const notes = confidenceNotes(cal);
    expect(notes.some((n) => n.startsWith("confidenceBand="))).toBe(true);
    expect(notes.some((n) => n.startsWith("confidenceNonClaim:"))).toBe(true);
  });

  it("records discovery→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B33 tip was 454; later discovery leaf extracts may add more edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(454);
    const discCap = result.edgeCounts.find(
      (e) => e.from === "discovery" && e.to === "capabilities",
    );
    expect(discCap?.count).toBeGreaterThanOrEqual(2);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
