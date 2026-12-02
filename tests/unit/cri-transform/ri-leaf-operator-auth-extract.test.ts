import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_RI_LEAF_EXTRACT_OPERATOR_AUTH,
  CRI_TRANSFORM_RI_LEAF_OPERATOR_AUTH_SLICE,
  AUTHORIZE_RESEARCH_MUTATION,
  actorLabel,
  requireReconcileOperator,
  requireResearchReviewer,
  requireHistoryRewriteAuthority,
  CriDomainError,
} from "../../../capabilities/ri";
import {
  AUTHORIZE_RESEARCH_MUTATION as fromCriAuth,
  actorLabel as actorFromCri,
  requireReconcileOperator as reconcileFromCri,
  requireResearchReviewer as reviewerFromCri,
  requireHistoryRewriteAuthority as historyFromCri,
} from "../../../cri/operator-auth";
import {
  actorLabel as actorFromLeaf,
  requireReconcileOperator as reconcileFromLeaf,
} from "../../../capabilities/ri/operator-auth";
import {
  CRI_TRANSFORM_RI_LEAF_OPERATOR_AUTH_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_RI_LEAF_OPERATOR_AUTH_SLICE, () => {
  it("records a reversible operator-auth leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_RI_LEAF_OPERATOR_AUTH_SLICE).toBe(fromScanner);
    expect(CRI_RI_LEAF_EXTRACT_OPERATOR_AUTH.moduleId).toBe("operator-auth");
    expect(CRI_RI_LEAF_EXTRACT_OPERATOR_AUTH.fromPath).toBe(
      "cri/operator-auth.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_OPERATOR_AUTH.toPath).toBe(
      "capabilities/ri/operator-auth.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_OPERATOR_AUTH.status).toBe("LEAF_EXTRACT");
    expect(CRI_RI_LEAF_EXTRACT_OPERATOR_AUTH.movesPerformed).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT_OPERATOR_AUTH.compatibilityReExportAtOldPath).toBe(
      true,
    );
    expect(CRI_RI_LEAF_EXTRACT_OPERATOR_AUTH.massMove).toBe(false);
    expect(CRI_RI_LEAF_EXTRACT_OPERATOR_AUTH.reversible).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT_OPERATOR_AUTH.expandsCri0102AssuranceClaims).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/ri/operator-auth and keeps cri path as thin re-export", () => {
    const leaf = path.join(process.cwd(), "capabilities/ri/operator-auth.ts");
    const oldPath = path.join(process.cwd(), "cri/operator-auth.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function requireResearchReviewer/);
    expect(leafSrc).toMatch(/from ["']\.\/errors["']/);
    expect(oldSrc).not.toMatch(/export function requireResearchReviewer/);
    expect(oldSrc).toMatch(/from ["']\.\.\/capabilities\/ri\/operator-auth["']/);
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same function identity and auth guards", () => {
    expect(AUTHORIZE_RESEARCH_MUTATION).toBe(fromCriAuth);
    expect(AUTHORIZE_RESEARCH_MUTATION).toBe("YES_RESEARCH_MUTATION");
    expect(actorLabel).toBe(actorFromCri);
    expect(actorLabel).toBe(actorFromLeaf);
    expect(requireReconcileOperator).toBe(reconcileFromCri);
    expect(requireReconcileOperator).toBe(reconcileFromLeaf);
    expect(requireResearchReviewer).toBe(reviewerFromCri);
    expect(requireHistoryRewriteAuthority).toBe(historyFromCri);

    expect(actorLabel({ role: "reconcile_operator", actorId: "a1" })).toBe(
      "reconcile_operator:a1",
    );
    expect(() => requireReconcileOperator({ role: "unauthenticated" })).toThrow(
      CriDomainError,
    );
    expect(() =>
      requireResearchReviewer({
        role: "research_reviewer",
        authorize: AUTHORIZE_RESEARCH_MUTATION,
      }),
    ).not.toThrow();
    expect(() =>
      requireHistoryRewriteAuthority({
        role: "research_reviewer",
        authorize: AUTHORIZE_RESEARCH_MUTATION,
      }),
    ).toThrow(/append-only/);
  });

  it("records cri→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B20 tip was 427; later leaf extracts may add more cri→capabilities edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(427);
    const criCap = result.edgeCounts.find(
      (e) => e.from === "cri" && e.to === "capabilities",
    );
    expect(criCap?.count).toBeGreaterThanOrEqual(3);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
