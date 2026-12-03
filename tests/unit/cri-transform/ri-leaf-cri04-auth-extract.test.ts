import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_RI_LEAF_EXTRACT_CRI04_AUTH,
  CRI_TRANSFORM_RI_LEAF_CRI04_AUTH_SLICE,
  CRI04_AUTHORIZATION_STATUS,
  CRI04_CRI00_TRACKING,
  CRI04_NON_CLAIMS,
  CRI04_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
  buildCri04AuthorizationEvidence,
  cri04AuthorizationDigest,
  assertCri04AuthorizationEvidenceConsistent,
} from "../../../capabilities/ri";
import {
  buildCri04AuthorizationEvidence as fromCri,
  cri04AuthorizationDigest as digestFromCri,
  CRI04_AUTHORIZATION_STATUS as statusFromCri,
  assertCri04AuthorizationEvidenceConsistent as assertFromCri,
} from "../../../cri/cri-04-authorization";
import {
  buildCri04AuthorizationEvidence as fromLeaf,
  cri04AuthorizationDigest as digestFromLeaf,
} from "../../../capabilities/ri/cri-04-authorization";
import {
  CRI_TRANSFORM_RI_LEAF_CRI04_AUTH_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_RI_LEAF_CRI04_AUTH_SLICE, () => {
  it("records a reversible cri-04-authorization leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_RI_LEAF_CRI04_AUTH_SLICE).toBe(fromScanner);
    expect(CRI_RI_LEAF_EXTRACT_CRI04_AUTH.moduleId).toBe("cri-04-authorization");
    expect(CRI_RI_LEAF_EXTRACT_CRI04_AUTH.fromPath).toBe(
      "cri/cri-04-authorization.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_CRI04_AUTH.toPath).toBe(
      "capabilities/ri/cri-04-authorization.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_CRI04_AUTH.status).toBe("LEAF_EXTRACT");
    expect(CRI_RI_LEAF_EXTRACT_CRI04_AUTH.movesPerformed).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT_CRI04_AUTH.compatibilityReExportAtOldPath).toBe(
      true,
    );
    expect(CRI_RI_LEAF_EXTRACT_CRI04_AUTH.massMove).toBe(false);
    expect(CRI_RI_LEAF_EXTRACT_CRI04_AUTH.reversible).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT_CRI04_AUTH.expandsCri0102AssuranceClaims).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/ri and keeps cri path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/ri/cri-04-authorization.ts",
    );
    const oldPath = path.join(process.cwd(), "cri/cri-04-authorization.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function buildCri04AuthorizationEvidence/);
    expect(leafSrc).toMatch(/EXTERNAL_HOLD/);
    expect(oldSrc).not.toMatch(
      /export function buildCri04AuthorizationEvidence/,
    );
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/ri\/cri-04-authorization["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and hold honesty", () => {
    expect(buildCri04AuthorizationEvidence).toBe(fromCri);
    expect(buildCri04AuthorizationEvidence).toBe(fromLeaf);
    expect(cri04AuthorizationDigest).toBe(digestFromCri);
    expect(cri04AuthorizationDigest).toBe(digestFromLeaf);
    expect(CRI04_AUTHORIZATION_STATUS).toBe(statusFromCri);
    expect(assertCri04AuthorizationEvidenceConsistent).toBe(assertFromCri);

    const evidence = buildCri04AuthorizationEvidence();
    expect(evidence.authorizationStatus).toBe(CRI04_AUTHORIZATION_STATUS);
    expect(CRI04_CRI00_TRACKING).toBe("EXTERNAL_HOLD");
    expect(evidence.cri00Tracking).toBe("EXTERNAL_HOLD");
    expect(CRI04_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE).toBe(false);
    expect(CRI04_NON_CLAIMS).toContain("not_cri_00_disposition_complete");
    expect(CRI04_NON_CLAIMS).toContain("not_cri_05_authorized");
    expect(CRI04_NON_CLAIMS).toContain("not_self_approved");
    expect(evidence.selfApproved).toBe(false);
    const digest = cri04AuthorizationDigest(evidence);
    expect(digest).toHaveLength(64);
    expect(
      assertCri04AuthorizationEvidenceConsistent(process.cwd()).digest,
    ).toBe(digest);
  });

  it("records cri→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B26 tip was 440; later leaf extracts may add more cri→capabilities edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(440);
    const criCap = result.edgeCounts.find(
      (e) => e.from === "cri" && e.to === "capabilities",
    );
    expect(criCap?.count).toBeGreaterThanOrEqual(9);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
