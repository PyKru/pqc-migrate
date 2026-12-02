import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_ASSURANCE_EXTRACTION,
  CRI_ASSURANCE_CAPABILITY_ID,
  CRI_TRANSFORM_ASSURANCE_EXTRACTION_SLICE,
  assuranceFacadeWeakensEvidenceIsolation,
  assuranceFacadeWeakensIdentityAuth,
  assuranceFacadeRewritesVerdicts,
  ASSURANCE_BOUNDARY_DISCLAIMER,
  signBrokerRequest,
  verifyBrokerRequest,
  AUTHORIZATION_POLICY_VERSION,
  canTransition,
  assertTransition,
  PHASE3_CRI00_TRACKING,
  PHASE3_ACCEPTED_RISK_COUNT,
  PHASE3_ORG_AUTHORITATIVE_CONFIRMED_STATE,
} from "../../../capabilities/assurance";
import { ASSURANCE_BOUNDARY_DISCLAIMER as fromShared } from "../../../shared/domain/evidence/assurance-boundary";
import { signBrokerRequest as fromCvr } from "../../../cvr/evidence-broker";
import {
  CRI_TRANSFORM_ASSURANCE_EXTRACTION_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_ASSURANCE_EXTRACTION_SLICE, () => {
  it("establishes a non-empty capabilities/assurance boundary + façade", () => {
    expect(
      fs.existsSync(
        path.join(process.cwd(), "capabilities/assurance/boundary.ts"),
      ),
    ).toBe(true);
    expect(
      fs.existsSync(path.join(process.cwd(), "capabilities/assurance/index.ts")),
    ).toBe(true);
    expect(CRI_ASSURANCE_CAPABILITY_ID).toBe("CRI-Assurance");
    expect(CRI_ASSURANCE_EXTRACTION.ledgerTask).toBe("TX-P6-ASR");
    expect(CRI_ASSURANCE_EXTRACTION.movesPerformed).toBe(false);
    expect(CRI_TRANSFORM_ASSURANCE_EXTRACTION_SLICE).toBe(fromScanner);
  });

  it("does not weaken evidence isolation / identity / auth or rewrite verdicts", () => {
    expect(assuranceFacadeWeakensEvidenceIsolation()).toBe(false);
    expect(assuranceFacadeWeakensIdentityAuth()).toBe(false);
    expect(assuranceFacadeRewritesVerdicts()).toBe(false);
    expect(CRI_ASSURANCE_EXTRACTION.weakensEvidenceIsolation).toBe(false);
    expect(CRI_ASSURANCE_EXTRACTION.weakensIdentityAuth).toBe(false);
    expect(CRI_ASSURANCE_EXTRACTION.rewritesAssuranceVerdicts).toBe(false);
  });

  it("preserves disclaimer SoT and evidence-broker auth identity", () => {
    expect(ASSURANCE_BOUNDARY_DISCLAIMER).toBe(fromShared);
    expect(signBrokerRequest).toBe(fromCvr);
    expect(typeof verifyBrokerRequest).toBe("function");
    expect(AUTHORIZATION_POLICY_VERSION).toBeTruthy();
  });

  it("exposes state-machine guards and CRI-00 honesty markers (no hold reopen)", () => {
    expect(typeof canTransition).toBe("function");
    expect(typeof assertTransition).toBe("function");
    expect(PHASE3_CRI00_TRACKING).toBe("EXTERNAL_HOLD");
    expect(PHASE3_ACCEPTED_RISK_COUNT).toBe(0);
    expect(PHASE3_ORG_AUTHORITATIVE_CONFIRMED_STATE).toMatch(/BLOCKED/);
    const facadeSrc = fs.readFileSync(
      path.join(process.cwd(), "capabilities/assurance/index.ts"),
      "utf8",
    );
    // Curated façade — no live star-export of the cvr package root.
    const liveStarExport = facadeSrc
      .split("\n")
      .filter((l) => !l.trimStart().startsWith("*") && !l.trimStart().startsWith("//"))
      .join("\n");
    expect(liveStarExport).not.toMatch(/export \* from ["']\.\.\/\.\.\/cvr["']/);
  });

  it("records capabilities→cvr façade edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B15 tip was 410; later slices may add more capability façade edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(410);
    const capCvr = result.edgeCounts.find(
      (e) => e.from === "capabilities" && e.to === "cvr",
    );
    expect(capCvr?.count).toBeGreaterThanOrEqual(1);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
