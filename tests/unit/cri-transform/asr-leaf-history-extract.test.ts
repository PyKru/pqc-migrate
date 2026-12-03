import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_ASSURANCE_LEAF_EXTRACT_HISTORY,
  CRI_TRANSFORM_ASSURANCE_LEAF_HISTORY_SLICE,
  appendHistoryEntry,
  verifyHistoryChain,
  historyEntryDigestPreimage,
} from "../../../capabilities/assurance";
import {
  appendHistoryEntry as FromCvr,
  verifyHistoryChain as VerifyFromCvr,
  historyEntryDigestPreimage as PreimageFromCvr,
} from "../../../cvr/history";
import {
  appendHistoryEntry as FromLeaf,
  verifyHistoryChain as VerifyFromLeaf,
} from "../../../capabilities/assurance/history";
import {
  CRI_TRANSFORM_ASSURANCE_LEAF_HISTORY_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_ASSURANCE_LEAF_HISTORY_SLICE, () => {
  it("records a reversible Assurance history leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_ASSURANCE_LEAF_HISTORY_SLICE).toBe(fromScanner);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_HISTORY.moduleId).toBe("history");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_HISTORY.fromPath).toBe("cvr/history.ts");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_HISTORY.toPath).toBe(
      "capabilities/assurance/history.ts",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_HISTORY.status).toBe("LEAF_EXTRACT");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_HISTORY.movesPerformed).toBe(true);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_HISTORY.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_HISTORY.massMove).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_HISTORY.reversible).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_HISTORY.weakensEvidenceIsolation).toBe(
      false,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_HISTORY.weakensIdentityAuth).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_HISTORY.rewritesAssuranceVerdicts).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/assurance and keeps cvr path as thin re-export", () => {
    const leaf = path.join(process.cwd(), "capabilities/assurance/history.ts");
    const oldPath = path.join(process.cwd(), "cvr/history.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function appendHistoryEntry/);
    expect(leafSrc).toMatch(/export function verifyHistoryChain/);
    expect(oldSrc).not.toMatch(/export function appendHistoryEntry/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/assurance\/history["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and honesty", () => {
    expect(appendHistoryEntry).toBe(FromCvr);
    expect(appendHistoryEntry).toBe(FromLeaf);
    expect(verifyHistoryChain).toBe(VerifyFromCvr);
    expect(verifyHistoryChain).toBe(VerifyFromLeaf);
    expect(historyEntryDigestPreimage).toBe(PreimageFromCvr);

    const first = appendHistoryEntry({
      caseId: "cvr-case-b59",
      sequence: 1,
      kind: "state_transition",
      summary: "ingest",
      payload: { to: "INGESTED" },
      seed: "b59-hist-1",
      recordedAt: "2026-01-01T00:00:00.000Z",
    });
    expect(first.sequence).toBe(1);
    expect(first.entryId).toMatch(/^cvr-hist-/);
    const chain = verifyHistoryChain([first]);
    expect(chain.ok).toBe(true);
  });

  it("records cvr→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B59 tip was 505; later leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(505);
    const cvrCap = result.edgeCounts.find(
      (e) => e.from === "cvr" && e.to === "capabilities",
    );
    expect((cvrCap?.count ?? 0)).toBeGreaterThanOrEqual(7);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
