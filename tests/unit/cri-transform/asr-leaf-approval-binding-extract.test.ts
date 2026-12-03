import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_ASSURANCE_LEAF_EXTRACT_APPROVAL_BINDING,
  CRI_TRANSFORM_ASSURANCE_LEAF_APPROVAL_BINDING_SLICE,
  computePlanApprovalBinding,
  approvalBindingsEqual,
  isPlanApprovalBindingCurrent,
  invalidateStalePlanApprovals,
} from "../../../capabilities/assurance";
import {
  computePlanApprovalBinding as FromCvr,
  approvalBindingsEqual as EqualFromCvr,
  isPlanApprovalBindingCurrent as CurrentFromCvr,
  invalidateStalePlanApprovals as InvalidateFromCvr,
} from "../../../cvr/approval-binding";
import {
  computePlanApprovalBinding as FromLeaf,
  approvalBindingsEqual as EqualFromLeaf,
} from "../../../capabilities/assurance/approval-binding";
import type {
  CvrCaseAggregate,
  PlanApprovalBinding,
  ResponsePlan,
} from "../../../capabilities/assurance/types";
import {
  CRI_TRANSFORM_ASSURANCE_LEAF_APPROVAL_BINDING_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_ASSURANCE_LEAF_APPROVAL_BINDING_SLICE, () => {
  it("records a reversible Assurance approval-binding leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_ASSURANCE_LEAF_APPROVAL_BINDING_SLICE).toBe(
      fromScanner,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_APPROVAL_BINDING.moduleId).toBe(
      "approval-binding",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_APPROVAL_BINDING.fromPath).toBe(
      "cvr/approval-binding.ts",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_APPROVAL_BINDING.toPath).toBe(
      "capabilities/assurance/approval-binding.ts",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_APPROVAL_BINDING.status).toBe(
      "LEAF_EXTRACT",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_APPROVAL_BINDING.movesPerformed).toBe(
      true,
    );
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_APPROVAL_BINDING.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_APPROVAL_BINDING.massMove).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_APPROVAL_BINDING.reversible).toBe(true);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_APPROVAL_BINDING.weakensEvidenceIsolation,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_APPROVAL_BINDING.weakensIdentityAuth,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_APPROVAL_BINDING.rewritesAssuranceVerdicts,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/assurance and keeps cvr path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/assurance/approval-binding.ts",
    );
    const oldPath = path.join(process.cwd(), "cvr/approval-binding.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function computePlanApprovalBinding/);
    expect(leafSrc).toMatch(/export function approvalBindingsEqual/);
    expect(oldSrc).not.toMatch(/export function computePlanApprovalBinding/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/assurance\/approval-binding["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and honesty", () => {
    expect(computePlanApprovalBinding).toBe(FromCvr);
    expect(computePlanApprovalBinding).toBe(FromLeaf);
    expect(approvalBindingsEqual).toBe(EqualFromCvr);
    expect(approvalBindingsEqual).toBe(EqualFromLeaf);
    expect(isPlanApprovalBindingCurrent).toBe(CurrentFromCvr);
    expect(invalidateStalePlanApprovals).toBe(InvalidateFromCvr);

    const a: PlanApprovalBinding = {
      planId: "cvr-plan-1",
      planVersion: 1,
      researchAssessmentIds: [],
      exposureAssessmentIds: [],
      riskAssessmentIds: [],
      recommendationIds: [],
    };
    const b: PlanApprovalBinding = { ...a };
    expect(approvalBindingsEqual(a, b)).toBe(true);

    const plan = {
      responsePlanId: "cvr-plan-1",
      caseId: "cvr-case-1",
      planVersion: 1,
      claimIds: [],
      recommendationIds: [],
      approvalStatus: "draft",
    } as unknown as ResponsePlan;
    const agg = {
      researchAssessments: {},
      exposures: {},
      risks: {},
      plans: {},
    } as unknown as CvrCaseAggregate;
    expect(isPlanApprovalBindingCurrent(agg, plan)).toBe(false);
  });

  it("records cvr→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B60 tip was 506; later leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(506);
    const cvrCap = result.edgeCounts.find(
      (e) => e.from === "cvr" && e.to === "capabilities",
    );
    expect((cvrCap?.count ?? 0)).toBeGreaterThanOrEqual(8);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
