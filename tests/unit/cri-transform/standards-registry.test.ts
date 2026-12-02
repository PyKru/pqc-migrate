import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_STANDARDS_REGISTRY_SCHEMA_VERSION,
  SHARED_STANDARDS_SEED,
  getStandardById,
  listPublishedStandards,
  mapAlgorithmStandardLabel,
  standardImpliesProductCertification,
} from "../../../shared/domain/standards/registry";
import {
  getStandardById as fromCore,
  mapAlgorithmStandardLabel as mapFromCore,
  standardImpliesProductCertification as impliesFromCore,
} from "../../../core/algorithm-registry/standards";
import { ALGORITHM_REGISTRY } from "../../../core/algorithm-registry";
import {
  CRI_TRANSFORM_STANDARDS_REGISTRY_SLICE,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_STANDARDS_REGISTRY_SLICE, () => {
  it("seeds shared/domain/standards/registry.ts", () => {
    expect(
      fs.existsSync(path.join(process.cwd(), "shared/domain/standards/registry.ts")),
    ).toBe(true);
    expect(SHARED_STANDARDS_SEED.length).toBeGreaterThanOrEqual(4);
    expect(SHARED_STANDARDS_SEED[0]?.schemaVersion).toBe(
      CRI_STANDARDS_REGISTRY_SCHEMA_VERSION,
    );
  });

  it("looks up published standards without implying product certification", () => {
    const fips203 = getStandardById("FIPS-203");
    expect(fips203?.authority).toBe("NIST");
    expect(fips203?.status).toBe("published");
    expect(standardImpliesProductCertification(fips203!)).toBe(false);
    expect(listPublishedStandards().every((s) => s.status === "published")).toBe(
      true,
    );
    expect(mapAlgorithmStandardLabel("FIPS 203")).toBe("FIPS-203");
    expect(mapAlgorithmStandardLabel("totally-made-up")).toBeUndefined();
  });

  it("maps existing algorithm-registry standard labels where known", () => {
    const mapped = ALGORITHM_REGISTRY.map((a) =>
      mapAlgorithmStandardLabel(a.standard),
    ).filter(Boolean);
    expect(mapped).toContain("FIPS-203");
    expect(mapped).toContain("FIPS-204");
    expect(mapped).toContain("FIPS-205");
  });

  it("exposes the same helpers via core/algorithm-registry façade", () => {
    expect(fromCore("FIPS-204")?.id).toBe("FIPS-204");
    expect(mapFromCore("FIPS 205")).toBe("FIPS-205");
    expect(impliesFromCore(fromCore("FIPS-203")!)).toBe(false);
  });

  it("records tip edge growth from core→shared standards façade", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B06 tip was 367; later slices may add more →shared façades.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(367);
    const coreShared = result.edgeCounts.find(
      (e) => e.from === "core" && e.to === "shared",
    );
    expect(coreShared?.count).toBeGreaterThanOrEqual(5);
  });
});
