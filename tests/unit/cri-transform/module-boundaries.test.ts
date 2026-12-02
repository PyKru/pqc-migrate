import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  ALLOWLISTED_VIOLATING_EDGES,
  assertBoundaries,
  BOUNDARY_PACKAGES,
  CRI_TRANSFORM_BOUNDARY_SLICE,
  KNOWN_PACKAGE_CYCLES,
  PACKAGE_OWNERSHIP,
  scanBoundaries,
  SHARED_DOMAIN_SOT,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_BOUNDARY_SLICE, () => {
  it("covers every boundary package with ownership metadata", () => {
    const owned = new Set(PACKAGE_OWNERSHIP.map((p) => p.package));
    for (const pkg of BOUNDARY_PACKAGES) {
      expect(owned.has(pkg), `missing ownership for ${pkg}`).toBe(true);
    }
  });

  it("keeps shared-domain SoT files and symbols resolvable", () => {
    for (const sot of SHARED_DOMAIN_SOT) {
      expect(fs.existsSync(path.join(process.cwd(), sot.path)), sot.path).toBe(true);
      expect(sot.symbols.length).toBeGreaterThan(0);
    }
  });

  it("freezes known violating edges and package cycles", () => {
    expect(ALLOWLISTED_VIOLATING_EDGES.length).toBeGreaterThan(0);
    expect(KNOWN_PACKAGE_CYCLES).toEqual([
      "core>engines>core",
      "core>engines>discovery>core",
      "core>engines>discovery>infrastructure>core",
      "core>engines>migration>core",
      "engines>migration>engines",
    ]);
  });

  it("enforces import-direction contracts against the live graph", () => {
    const result = scanBoundaries();
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
    expect(() => assertBoundaries(result)).not.toThrow();
  });

  it("does not create empty shared/domain target tree in this slice", () => {
    expect(fs.existsSync(path.join(process.cwd(), "shared/domain"))).toBe(false);
  });
});
