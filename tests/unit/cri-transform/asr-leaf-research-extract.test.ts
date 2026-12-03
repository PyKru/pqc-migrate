import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_ASSURANCE_LEAF_EXTRACT_RESEARCH,
  CRI_TRANSFORM_ASSURANCE_LEAF_RESEARCH_SLICE,
  ingestResearchArtifact,
  assertClaimArtifactIntact,
  runResearchPipeline,
  assessClaim,
  normalizeClaim,
} from "../../../capabilities/assurance";
import {
  ingestResearchArtifact as FromCvr,
  assertClaimArtifactIntact as AssertFromCvr,
  runResearchPipeline as PipelineFromCvr,
  assessClaim as AssessFromCvr,
  normalizeClaim as NormalizeFromCvr,
} from "../../../cvr/research";
import {
  ingestResearchArtifact as FromLeaf,
  assertClaimArtifactIntact as AssertFromLeaf,
  runResearchPipeline as PipelineFromLeaf,
  assessClaim as AssessFromLeaf,
  normalizeClaim as NormalizeFromLeaf,
} from "../../../capabilities/assurance/research";
import { runResearchPipeline as FromPipelinePath } from "../../../cvr/research/pipeline";
import { assertClaimArtifactIntact as FromGatePath } from "../../../cvr/research/integrity-gate";
import {
  CRI_TRANSFORM_ASSURANCE_LEAF_RESEARCH_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_ASSURANCE_LEAF_RESEARCH_SLICE, () => {
  it("records a reversible Assurance research directory extract with compat barrel metadata", () => {
    expect(CRI_TRANSFORM_ASSURANCE_LEAF_RESEARCH_SLICE).toBe(fromScanner);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_RESEARCH.moduleId).toBe("research");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_RESEARCH.fromPath).toBe("cvr/research/");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_RESEARCH.toPath).toBe(
      "capabilities/assurance/research/",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_RESEARCH.status).toBe("LEAF_EXTRACT");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_RESEARCH.movesPerformed).toBe(true);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_RESEARCH.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_RESEARCH.massMove).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_RESEARCH.directoryExtract).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_RESEARCH.reversible).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_RESEARCH.weakensEvidenceIsolation).toBe(
      false,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_RESEARCH.weakensIdentityAuth).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_RESEARCH.rewritesAssuranceVerdicts).toBe(
      false,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_RESEARCH.reopensCri00ExternalHold).toBe(
      false,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_RESEARCH.inventsAcceptedRiskOwners).toBe(
      false,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_RESEARCH.expandsPhase3ProductScope).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/assurance and keeps cvr path as thin compat barrel", () => {
    const leafDir = path.join(
      process.cwd(),
      "capabilities/assurance/research",
    );
    const oldDir = path.join(process.cwd(), "cvr/research");
    for (const name of [
      "index.ts",
      "constants.ts",
      "registry.ts",
      "ingest.ts",
      "integrity-gate.ts",
      "extract.ts",
      "normalize.ts",
      "assess.ts",
      "scope.ts",
      "pipeline.ts",
      "artifacts.ts",
      "demo.ts",
    ]) {
      expect(fs.existsSync(path.join(leafDir, name))).toBe(true);
      expect(fs.existsSync(path.join(oldDir, name))).toBe(true);
    }
    const leafIngest = fs.readFileSync(path.join(leafDir, "ingest.ts"), "utf8");
    const oldIngest = fs.readFileSync(path.join(oldDir, "ingest.ts"), "utf8");
    const oldIndex = fs.readFileSync(path.join(oldDir, "index.ts"), "utf8");
    expect(leafIngest).toMatch(/export function ingestResearchArtifact/);
    expect(leafIngest).toMatch(/export interface IngestResearchOptions/);
    expect(oldIngest).not.toMatch(/export function ingestResearchArtifact/);
    expect(oldIngest).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/assurance\/research\/ingest["']/,
    );
    expect(oldIngest).toMatch(/Compatibility re-export/);
    expect(oldIndex).toMatch(/Compatibility re-export/);
    expect(oldIndex).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/assurance\/research["']/,
    );
    // Dynamic evidence-broker import stays package-local under assurance.
    expect(leafIngest).toMatch(
      /import\(["']\.\.\/evidence-broker\/client["']\)/,
    );
  });

  it("preserves before/after behavior: same identity and honesty", () => {
    expect(ingestResearchArtifact).toBe(FromCvr);
    expect(ingestResearchArtifact).toBe(FromLeaf);
    expect(assertClaimArtifactIntact).toBe(AssertFromCvr);
    expect(assertClaimArtifactIntact).toBe(AssertFromLeaf);
    expect(assertClaimArtifactIntact).toBe(FromGatePath);
    expect(runResearchPipeline).toBe(PipelineFromCvr);
    expect(runResearchPipeline).toBe(PipelineFromLeaf);
    expect(runResearchPipeline).toBe(FromPipelinePath);
    expect(assessClaim).toBe(AssessFromCvr);
    expect(assessClaim).toBe(AssessFromLeaf);
    expect(normalizeClaim).toBe(NormalizeFromCvr);
    expect(normalizeClaim).toBe(NormalizeFromLeaf);
    expect(typeof ingestResearchArtifact).toBe("function");
  });

  it("records cvr→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B74 tip: +10 vs B73 (cvr→capabilities research compat − local research retargets).
    expect(result.crossPackageEdgeCount).toBe(560);
    const cvrCap = result.edgeCounts.find(
      (e) => e.from === "cvr" && e.to === "capabilities",
    );
    expect((cvrCap?.count ?? 0)).toBeGreaterThanOrEqual(68);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
