import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_ASSURANCE_LEAF_EXTRACT_SERVICE,
  CRI_TRANSFORM_ASSURANCE_LEAF_SERVICE_SLICE,
  CvrCaseService,
  rejectCrossCaseAttach,
} from "../../../capabilities/assurance";
import {
  CvrCaseService as FromCvr,
  rejectCrossCaseAttach as RejectFromCvr,
} from "../../../cvr/service";
import {
  CvrCaseService as FromLeaf,
  rejectCrossCaseAttach as RejectFromLeaf,
} from "../../../capabilities/assurance/service";
import type {
  CreateCaseInput as CreateFromCvr,
  IngestDisclosureInput as IngestFromCvr,
} from "../../../cvr/service";
import type {
  CreateCaseInput as CreateFromLeaf,
  IngestDisclosureInput as IngestFromLeaf,
} from "../../../capabilities/assurance/service";
import {
  CRI_TRANSFORM_ASSURANCE_LEAF_SERVICE_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_ASSURANCE_LEAF_SERVICE_SLICE, () => {
  it("records a reversible Assurance service leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_ASSURANCE_LEAF_SERVICE_SLICE).toBe(fromScanner);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_SERVICE.moduleId).toBe("service");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_SERVICE.fromPath).toBe("cvr/service.ts");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_SERVICE.toPath).toBe(
      "capabilities/assurance/service.ts",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_SERVICE.status).toBe("LEAF_EXTRACT");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_SERVICE.movesPerformed).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_SERVICE.compatibilityReExportAtOldPath).toBe(
      true,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_SERVICE.massMove).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_SERVICE.reversible).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_SERVICE.weakensEvidenceIsolation).toBe(
      false,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_SERVICE.weakensIdentityAuth).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_SERVICE.rewritesAssuranceVerdicts).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/assurance and keeps cvr path as thin re-export", () => {
    const leaf = path.join(process.cwd(), "capabilities/assurance/service.ts");
    const oldPath = path.join(process.cwd(), "cvr/service.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export class CvrCaseService/);
    expect(leafSrc).toMatch(/from ["']\.\/store["']/);
    expect(oldSrc).not.toMatch(/export class CvrCaseService/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/assurance\/service["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and honesty", () => {
    expect(CvrCaseService).toBe(FromCvr);
    expect(CvrCaseService).toBe(FromLeaf);
    expect(rejectCrossCaseAttach).toBe(RejectFromCvr);
    expect(rejectCrossCaseAttach).toBe(RejectFromLeaf);

    type _CreateCheck = CreateFromCvr extends CreateFromLeaf
      ? CreateFromLeaf extends CreateFromCvr
        ? true
        : never
      : never;
    const createOk: _CreateCheck = true;
    expect(createOk).toBe(true);

    type _IngestCheck = IngestFromCvr extends IngestFromLeaf
      ? IngestFromLeaf extends IngestFromCvr
        ? true
        : never
      : never;
    const ingestOk: _IngestCheck = true;
    expect(ingestOk).toBe(true);

    expect(typeof CvrCaseService).toBe("function");
    expect(typeof rejectCrossCaseAttach).toBe("function");
  });

  it("records cvr→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B63 tip was 511; later leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(511);
    const cvrCap = result.edgeCounts.find(
      (e) => e.from === "cvr" && e.to === "capabilities",
    );
    expect((cvrCap?.count ?? 0)).toBeGreaterThanOrEqual(12);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
