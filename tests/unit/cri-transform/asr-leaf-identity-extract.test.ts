import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_ASSURANCE_LEAF_EXTRACT_IDENTITY,
  CRI_TRANSFORM_ASSURANCE_LEAF_IDENTITY_SLICE,
  AUTHORIZATION_POLICY_VERSION,
  ReviewerAuthorizationService,
  buildReviewSubject,
  subjectDigest,
} from "../../../capabilities/assurance";
import {
  AUTHORIZATION_POLICY_VERSION as FromCvr,
  ReviewerAuthorizationService as AuthFromCvr,
  buildReviewSubject as BuildFromCvr,
  subjectDigest as DigestFromCvr,
} from "../../../cvr/identity";
import {
  AUTHORIZATION_POLICY_VERSION as FromLeaf,
  ReviewerAuthorizationService as AuthFromLeaf,
  buildReviewSubject as BuildFromLeaf,
  subjectDigest as DigestFromLeaf,
} from "../../../capabilities/assurance/identity";
import { createTestIdp } from "../../../cvr/identity/test-idp";
import { createTestIdp as CreateTestIdpFromLeaf } from "../../../capabilities/assurance/identity/test-idp";
import {
  CRI_TRANSFORM_ASSURANCE_LEAF_IDENTITY_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_ASSURANCE_LEAF_IDENTITY_SLICE, () => {
  it("records a reversible Assurance identity directory extract with compat barrel metadata", () => {
    expect(CRI_TRANSFORM_ASSURANCE_LEAF_IDENTITY_SLICE).toBe(fromScanner);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDENTITY.moduleId).toBe("identity");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDENTITY.fromPath).toBe("cvr/identity/");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDENTITY.toPath).toBe(
      "capabilities/assurance/identity/",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDENTITY.status).toBe("LEAF_EXTRACT");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDENTITY.movesPerformed).toBe(true);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_IDENTITY.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDENTITY.massMove).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDENTITY.directoryExtract).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDENTITY.reversible).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDENTITY.weakensEvidenceIsolation).toBe(
      false,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDENTITY.weakensIdentityAuth).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDENTITY.rewritesAssuranceVerdicts).toBe(
      false,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDENTITY.reopensCri00ExternalHold).toBe(
      false,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_IDENTITY.inventsAcceptedRiskOwners).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/assurance and keeps cvr path as thin compat barrel", () => {
    const leafDir = path.join(process.cwd(), "capabilities/assurance/identity");
    const oldDir = path.join(process.cwd(), "cvr/identity");
    for (const name of [
      "index.ts",
      "authorization.ts",
      "attestation.ts",
      "authenticated-review.ts",
      "keys.ts",
      "oidc.ts",
      "webauthn.ts",
      "types.ts",
      "test-idp.ts",
    ]) {
      expect(fs.existsSync(path.join(leafDir, name))).toBe(true);
      expect(fs.existsSync(path.join(oldDir, name))).toBe(true);
    }
    const leafAuth = fs.readFileSync(
      path.join(leafDir, "authorization.ts"),
      "utf8",
    );
    const oldAuth = fs.readFileSync(path.join(oldDir, "authorization.ts"), "utf8");
    const oldIndex = fs.readFileSync(path.join(oldDir, "index.ts"), "utf8");
    const leafReview = fs.readFileSync(
      path.join(leafDir, "authenticated-review.ts"),
      "utf8",
    );
    expect(leafAuth).toMatch(/export class ReviewerAuthorizationService/);
    expect(oldAuth).not.toMatch(/export class ReviewerAuthorizationService/);
    expect(oldAuth).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/assurance\/identity\/authorization["']/,
    );
    expect(oldAuth).toMatch(/Compatibility re-export/);
    expect(oldIndex).toMatch(/Compatibility re-export/);
    expect(oldIndex).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/assurance\/identity["']/,
    );
    expect(leafReview).toMatch(
      /from ["']\.\.\/\.\.\/\.\.\/cvr\/research\/integrity-gate["']/,
    );
    expect(leafAuth).toMatch(/hardwareBacked|AUTHORIZATION_POLICY_VERSION/);
  });

  it("preserves before/after behavior: same identity and honesty", () => {
    expect(AUTHORIZATION_POLICY_VERSION).toBe(FromCvr);
    expect(AUTHORIZATION_POLICY_VERSION).toBe(FromLeaf);
    expect(ReviewerAuthorizationService).toBe(AuthFromCvr);
    expect(ReviewerAuthorizationService).toBe(AuthFromLeaf);
    expect(buildReviewSubject).toBe(BuildFromCvr);
    expect(buildReviewSubject).toBe(BuildFromLeaf);
    expect(subjectDigest).toBe(DigestFromCvr);
    expect(subjectDigest).toBe(DigestFromLeaf);
    expect(createTestIdp).toBe(CreateTestIdpFromLeaf);
    expect(["string", "number"]).toContain(typeof AUTHORIZATION_POLICY_VERSION);
  });

  it("records cvr→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B72 tip: +12 vs B71 (cvr→capabilities identity compat; façade off cvr −2;
    // + capabilities→cvr research integrity-gate retained).
    expect(result.crossPackageEdgeCount).toBe(537);
    const cvrCap = result.edgeCounts.find(
      (e) => e.from === "cvr" && e.to === "capabilities",
    );
    expect((cvrCap?.count ?? 0)).toBeGreaterThanOrEqual(44);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
