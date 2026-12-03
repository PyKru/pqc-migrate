import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_RI_LEAF_EXTRACT_INGEST_SCALE,
  CRI_TRANSFORM_RI_LEAF_INGEST_SCALE_SLICE,
  INGEST_SCALE_GATE_RESOLUTION_STATUS,
  INGEST_SCALE_NON_CLAIMS,
  CONTINUOUS_INGESTION_READY_FORBIDDEN,
  buildIngestScaleGateEvidence,
  ingestScaleGateDigest,
  assertIngestScaleEvidenceConsistent,
} from "../../../capabilities/ri";
import {
  buildIngestScaleGateEvidence as fromCri,
  ingestScaleGateDigest as digestFromCri,
  INGEST_SCALE_GATE_RESOLUTION_STATUS as statusFromCri,
  assertIngestScaleEvidenceConsistent as assertFromCri,
} from "../../../cri/ingest-scale-authorization-gate";
import {
  buildIngestScaleGateEvidence as fromLeaf,
  ingestScaleGateDigest as digestFromLeaf,
} from "../../../capabilities/ri/ingest-scale-authorization-gate";
import {
  CRI_TRANSFORM_RI_LEAF_INGEST_SCALE_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_RI_LEAF_INGEST_SCALE_SLICE, () => {
  it("records a reversible ingest-scale-authorization-gate leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_RI_LEAF_INGEST_SCALE_SLICE).toBe(fromScanner);
    expect(CRI_RI_LEAF_EXTRACT_INGEST_SCALE.moduleId).toBe(
      "ingest-scale-authorization-gate",
    );
    expect(CRI_RI_LEAF_EXTRACT_INGEST_SCALE.fromPath).toBe(
      "cri/ingest-scale-authorization-gate.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_INGEST_SCALE.toPath).toBe(
      "capabilities/ri/ingest-scale-authorization-gate.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_INGEST_SCALE.status).toBe("LEAF_EXTRACT");
    expect(CRI_RI_LEAF_EXTRACT_INGEST_SCALE.movesPerformed).toBe(true);
    expect(
      CRI_RI_LEAF_EXTRACT_INGEST_SCALE.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT_INGEST_SCALE.massMove).toBe(false);
    expect(CRI_RI_LEAF_EXTRACT_INGEST_SCALE.reversible).toBe(true);
    expect(
      CRI_RI_LEAF_EXTRACT_INGEST_SCALE.expandsCri0102AssuranceClaims,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/ri and keeps cri path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/ri/ingest-scale-authorization-gate.ts",
    );
    const oldPath = path.join(
      process.cwd(),
      "cri/ingest-scale-authorization-gate.ts",
    );
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function buildIngestScaleGateEvidence/);
    expect(leafSrc).toMatch(/CONTINUOUS_INGESTION_READY_FORBIDDEN/);
    expect(oldSrc).not.toMatch(/export function buildIngestScaleGateEvidence/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/ri\/ingest-scale-authorization-gate["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and hold honesty", () => {
    expect(buildIngestScaleGateEvidence).toBe(fromCri);
    expect(buildIngestScaleGateEvidence).toBe(fromLeaf);
    expect(ingestScaleGateDigest).toBe(digestFromCri);
    expect(ingestScaleGateDigest).toBe(digestFromLeaf);
    expect(INGEST_SCALE_GATE_RESOLUTION_STATUS).toBe(statusFromCri);
    expect(assertIngestScaleEvidenceConsistent).toBe(assertFromCri);

    const evidence = buildIngestScaleGateEvidence();
    expect(evidence.gateResolutionStatus).toBe(
      INGEST_SCALE_GATE_RESOLUTION_STATUS,
    );
    expect(CONTINUOUS_INGESTION_READY_FORBIDDEN).toBe(
      "CONTINUOUS_INGESTION_READY",
    );
    expect(INGEST_SCALE_NON_CLAIMS).toEqual(
      expect.arrayContaining([expect.stringMatching(/not_/)]),
    );
    const digest = ingestScaleGateDigest(evidence);
    expect(digest).toHaveLength(64);
    expect(assertIngestScaleEvidenceConsistent(process.cwd()).digest).toBe(
      digest,
    );
  });

  it("records cri→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B30 tip was 448; later leaf extracts may add more cri→capabilities edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(448);
    const criCap = result.edgeCounts.find(
      (e) => e.from === "cri" && e.to === "capabilities",
    );
    expect(criCap?.count).toBeGreaterThanOrEqual(13);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
