import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  ASSURANCE_BOUNDARY_DISCLAIMER as fromShared,
  CRI_EVIDENCE_REF_SCHEMA_VERSION,
  createEvidenceReference,
  isSha256Hex,
} from "../../../shared/domain/evidence";
import { ASSURANCE_BOUNDARY_DISCLAIMER as fromCoreShim } from "../../../core/interop/external/assurance-disclaimer";
import { CRI_TRANSFORM_SHARED_DOMAIN_SLICE } from "../../../scripts/cri-module-boundaries";

const FIXED_SHA256 = "a".repeat(64);

describe(CRI_TRANSFORM_SHARED_DOMAIN_SLICE, () => {
  it("seeds a non-empty shared/domain/evidence contract tree", () => {
    const root = path.join(process.cwd(), "shared/domain/evidence");
    expect(fs.existsSync(root)).toBe(true);
    expect(fs.existsSync(path.join(root, "assurance-boundary.ts"))).toBe(true);
    expect(fs.existsSync(path.join(root, "references.ts"))).toBe(true);
    expect(fs.existsSync(path.join(root, "index.ts"))).toBe(true);
  });

  it("keeps assurance-boundary disclaimer text identical via core shim", () => {
    expect(fromShared).toBe(fromCoreShim);
    expect(fromShared.includes("not third-party certification")).toBe(true);
    expect(fromShared.includes("FIPS 140-3")).toBe(true);
  });

  it("builds EvidenceReference digests without inventing certification", () => {
    expect(isSha256Hex(FIXED_SHA256)).toBe(true);
    expect(isSha256Hex("deadbeef")).toBe(false);

    const ref = createEvidenceReference({
      id: "ev-1",
      kind: "interop-attestation",
      digestHex: FIXED_SHA256,
    });
    expect(ref.schemaVersion).toBe(CRI_EVIDENCE_REF_SCHEMA_VERSION);
    expect(ref.trustClass).toBe("locally_reproducible");
    expect(ref.digest.algorithm).toBe("sha256");
    expect(ref.digest.hex).toBe(FIXED_SHA256);

    expect(() =>
      createEvidenceReference({ id: "x", kind: "y", digestHex: "nope" }),
    ).toThrow(/64-char/);
  });
});
