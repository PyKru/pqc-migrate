import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_ASSURANCE_LEAF_EXTRACT_IDS,
  CRI_TRANSFORM_ASSURANCE_LEAF_IDS_SLICE,
  newCvrId,
  deterministicToken,
  contentSha256,
  digestCanonical,
} from "../../../capabilities/assurance";
import {
  newCvrId as IdFromCvr,
  deterministicToken as TokenFromCvr,
  contentSha256 as ShaFromCvr,
  digestCanonical as DigestFromCvr,
  type CvrIdKind as KindFromCvr,
} from "../../../cvr/ids";
import {
  newCvrId as IdFromLeaf,
  deterministicToken as TokenFromLeaf,
  type CvrIdKind as KindFromLeaf,
} from "../../../capabilities/assurance/ids";
import {
  CRI_TRANSFORM_ASSURANCE_LEAF_IDS_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_ASSURANCE_LEAF_IDS_SLICE, () => {
  it("records a reversible Assurance ids leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_ASSURANCE_LEAF_IDS_SLICE).toBe(fromScanner);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDS.moduleId).toBe("ids");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDS.fromPath).toBe("cvr/ids.ts");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDS.toPath).toBe(
      "capabilities/assurance/ids.ts",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDS.status).toBe("LEAF_EXTRACT");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDS.movesPerformed).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDS.compatibilityReExportAtOldPath).toBe(
      true,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDS.massMove).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDS.reversible).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDS.weakensEvidenceIsolation).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDS.weakensIdentityAuth).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDS.rewritesAssuranceVerdicts).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/assurance and keeps cvr path as thin re-export", () => {
    const leaf = path.join(process.cwd(), "capabilities/assurance/ids.ts");
    const oldPath = path.join(process.cwd(), "cvr/ids.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function newCvrId/);
    expect(leafSrc).toMatch(/export function deterministicToken/);
    expect(oldSrc).not.toMatch(/export function newCvrId/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/assurance\/ids["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and honesty", () => {
    expect(newCvrId).toBe(IdFromCvr);
    expect(newCvrId).toBe(IdFromLeaf);
    expect(deterministicToken).toBe(TokenFromCvr);
    expect(deterministicToken).toBe(TokenFromLeaf);
    expect(contentSha256).toBe(ShaFromCvr);
    expect(digestCanonical).toBe(DigestFromCvr);

    type _KindCheck = KindFromCvr extends KindFromLeaf
      ? KindFromLeaf extends KindFromCvr
        ? true
        : never
      : never;
    const kindOk: _KindCheck = true;
    expect(kindOk).toBe(true);

    const id = newCvrId("claim", { seed: "b56-leaf" });
    expect(id).toMatch(/^cvr-claim-/);
    expect(id).toBe(IdFromCvr("claim", { seed: "b56-leaf" }));
    expect(deterministicToken("b56-leaf")).toHaveLength(32);
    expect(contentSha256("hello")).toHaveLength(64);
  });

  it("records cvr→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B56 tip was 502; later leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(502);
    const cvrCap = result.edgeCounts.find(
      (e) => e.from === "cvr" && e.to === "capabilities",
    );
    expect((cvrCap?.count ?? 0)).toBeGreaterThanOrEqual(2);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
