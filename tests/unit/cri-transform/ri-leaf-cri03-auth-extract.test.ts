import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_RI_LEAF_EXTRACT_CRI03_AUTH,
  CRI_TRANSFORM_RI_LEAF_CRI03_AUTH_SLICE,
  CRI03_AUTHORIZATION_STATUS,
  CRI03_CRI00_TRACKING,
  CRI03_NON_CLAIMS,
  CRI03_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
  buildCri03AuthorizationEvidence,
  cri03AuthorizationDigest,
  assertCri03AuthorizationEvidenceConsistent,
} from "../../../capabilities/ri";
import {
  buildCri03AuthorizationEvidence as fromCri,
  cri03AuthorizationDigest as digestFromCri,
  CRI03_AUTHORIZATION_STATUS as statusFromCri,
  assertCri03AuthorizationEvidenceConsistent as assertFromCri,
} from "../../../cri/cri-03-authorization";
import {
  buildCri03AuthorizationEvidence as fromLeaf,
  cri03AuthorizationDigest as digestFromLeaf,
} from "../../../capabilities/ri/cri-03-authorization";
import {
  CRI_TRANSFORM_RI_LEAF_CRI03_AUTH_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_RI_LEAF_CRI03_AUTH_SLICE, () => {
  it("records a reversible cri-03-authorization leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_RI_LEAF_CRI03_AUTH_SLICE).toBe(fromScanner);
    expect(CRI_RI_LEAF_EXTRACT_CRI03_AUTH.moduleId).toBe("cri-03-authorization");
    expect(CRI_RI_LEAF_EXTRACT_CRI03_AUTH.fromPath).toBe(
      "cri/cri-03-authorization.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_CRI03_AUTH.toPath).toBe(
      "capabilities/ri/cri-03-authorization.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_CRI03_AUTH.status).toBe("LEAF_EXTRACT");
    expect(CRI_RI_LEAF_EXTRACT_CRI03_AUTH.movesPerformed).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT_CRI03_AUTH.compatibilityReExportAtOldPath).toBe(
      true,
    );
    expect(CRI_RI_LEAF_EXTRACT_CRI03_AUTH.massMove).toBe(false);
    expect(CRI_RI_LEAF_EXTRACT_CRI03_AUTH.reversible).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT_CRI03_AUTH.expandsCri0102AssuranceClaims).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/ri and keeps cri path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/ri/cri-03-authorization.ts",
    );
    const oldPath = path.join(process.cwd(), "cri/cri-03-authorization.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function buildCri03AuthorizationEvidence/);
    expect(leafSrc).toMatch(/EXTERNAL_HOLD/);
    expect(oldSrc).not.toMatch(
      /export function buildCri03AuthorizationEvidence/,
    );
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/ri\/cri-03-authorization["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and hold honesty", () => {
    expect(buildCri03AuthorizationEvidence).toBe(fromCri);
    expect(buildCri03AuthorizationEvidence).toBe(fromLeaf);
    expect(cri03AuthorizationDigest).toBe(digestFromCri);
    expect(cri03AuthorizationDigest).toBe(digestFromLeaf);
    expect(CRI03_AUTHORIZATION_STATUS).toBe(statusFromCri);
    expect(assertCri03AuthorizationEvidenceConsistent).toBe(assertFromCri);

    const evidence = buildCri03AuthorizationEvidence();
    expect(evidence.authorizationStatus).toBe(CRI03_AUTHORIZATION_STATUS);
    expect(CRI03_CRI00_TRACKING).toBe("EXTERNAL_HOLD");
    expect(evidence.cri00Tracking).toBe("EXTERNAL_HOLD");
    expect(CRI03_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE).toBe(false);
    expect(CRI03_NON_CLAIMS).toContain("not_cri_00_disposition_complete");
    expect(CRI03_NON_CLAIMS).toContain("not_cri_04_authorized");
    expect(CRI03_NON_CLAIMS).toContain("not_self_approved");
    expect(evidence.selfApproved).toBe(false);
    const digest = cri03AuthorizationDigest(evidence);
    expect(digest).toHaveLength(64);
    expect(
      assertCri03AuthorizationEvidenceConsistent(process.cwd()).digest,
    ).toBe(digest);
  });

  it("records cri→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B25 tip was 438; later leaf extracts may add more cri→capabilities edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(438);
    const criCap = result.edgeCounts.find(
      (e) => e.from === "cri" && e.to === "capabilities",
    );
    expect(criCap?.count).toBeGreaterThanOrEqual(8);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
