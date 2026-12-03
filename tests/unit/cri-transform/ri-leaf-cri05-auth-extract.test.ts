import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_RI_LEAF_EXTRACT_CRI05_AUTH,
  CRI_TRANSFORM_RI_LEAF_CRI05_AUTH_SLICE,
  CRI05_AUTHORIZATION_STATUS,
  CRI05_CRI00_TRACKING,
  CRI05_NON_CLAIMS,
  CRI05_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
  buildCri05AuthorizationEvidence,
  cri05AuthorizationDigest,
  assertCri05AuthorizationEvidenceConsistent,
} from "../../../capabilities/ri";
import {
  buildCri05AuthorizationEvidence as fromCri,
  cri05AuthorizationDigest as digestFromCri,
  CRI05_AUTHORIZATION_STATUS as statusFromCri,
  assertCri05AuthorizationEvidenceConsistent as assertFromCri,
} from "../../../cri/cri-05-authorization";
import {
  buildCri05AuthorizationEvidence as fromLeaf,
  cri05AuthorizationDigest as digestFromLeaf,
} from "../../../capabilities/ri/cri-05-authorization";
import {
  CRI_TRANSFORM_RI_LEAF_CRI05_AUTH_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_RI_LEAF_CRI05_AUTH_SLICE, () => {
  it("records a reversible cri-05-authorization leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_RI_LEAF_CRI05_AUTH_SLICE).toBe(fromScanner);
    expect(CRI_RI_LEAF_EXTRACT_CRI05_AUTH.moduleId).toBe("cri-05-authorization");
    expect(CRI_RI_LEAF_EXTRACT_CRI05_AUTH.fromPath).toBe(
      "cri/cri-05-authorization.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_CRI05_AUTH.toPath).toBe(
      "capabilities/ri/cri-05-authorization.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_CRI05_AUTH.status).toBe("LEAF_EXTRACT");
    expect(CRI_RI_LEAF_EXTRACT_CRI05_AUTH.movesPerformed).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT_CRI05_AUTH.compatibilityReExportAtOldPath).toBe(
      true,
    );
    expect(CRI_RI_LEAF_EXTRACT_CRI05_AUTH.massMove).toBe(false);
    expect(CRI_RI_LEAF_EXTRACT_CRI05_AUTH.reversible).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT_CRI05_AUTH.expandsCri0102AssuranceClaims).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/ri and keeps cri path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/ri/cri-05-authorization.ts",
    );
    const oldPath = path.join(process.cwd(), "cri/cri-05-authorization.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function buildCri05AuthorizationEvidence/);
    expect(leafSrc).toMatch(/EXTERNAL_HOLD/);
    expect(oldSrc).not.toMatch(
      /export function buildCri05AuthorizationEvidence/,
    );
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/ri\/cri-05-authorization["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and hold honesty", () => {
    expect(buildCri05AuthorizationEvidence).toBe(fromCri);
    expect(buildCri05AuthorizationEvidence).toBe(fromLeaf);
    expect(cri05AuthorizationDigest).toBe(digestFromCri);
    expect(cri05AuthorizationDigest).toBe(digestFromLeaf);
    expect(CRI05_AUTHORIZATION_STATUS).toBe(statusFromCri);
    expect(assertCri05AuthorizationEvidenceConsistent).toBe(assertFromCri);

    const evidence = buildCri05AuthorizationEvidence();
    expect(evidence.authorizationStatus).toBe(CRI05_AUTHORIZATION_STATUS);
    expect(CRI05_CRI00_TRACKING).toBe("EXTERNAL_HOLD");
    expect(evidence.cri00Tracking).toBe("EXTERNAL_HOLD");
    expect(CRI05_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE).toBe(false);
    expect(CRI05_NON_CLAIMS).toContain("not_cri_00_disposition_complete");
    expect(CRI05_NON_CLAIMS).toContain("not_self_approved");
    expect(evidence.selfApproved).toBe(false);
    const digest = cri05AuthorizationDigest(evidence);
    expect(digest).toHaveLength(64);
    expect(
      assertCri05AuthorizationEvidenceConsistent(process.cwd()).digest,
    ).toBe(digest);
  });

  it("records cri→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B27 tip was 442; later leaf extracts may add more cri→capabilities edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(442);
    const criCap = result.edgeCounts.find(
      (e) => e.from === "cri" && e.to === "capabilities",
    );
    expect(criCap?.count).toBeGreaterThanOrEqual(10);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
