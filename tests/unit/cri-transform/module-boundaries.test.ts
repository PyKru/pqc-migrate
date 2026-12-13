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
      "cri>capabilities>cri",
      // B32: discovery compat re-export ↔ capabilities (and existing cri/engines paths).
      "discovery>capabilities>discovery",
      "discovery>capabilities>cri>discovery",
      "engines>discovery>capabilities>engines",
      "engines>discovery>capabilities>cri>cvr>migration>engines",
      "core>engines>discovery>capabilities>cri>cvr>migration>core",
      "core>engines>discovery>capabilities>cri>cvr>migration>infrastructure>core",
      // B42: capabilities→core for CBOM bridge leaf.
      "core>engines>discovery>capabilities>core",
      // B43: migration compat re-export ↔ capabilities (PQM assessment leaf).
      "migration>capabilities>migration",
      "capabilities>cri>cvr>migration>capabilities",
      // B55: cvr compat re-export ↔ capabilities (Assurance errors leaf).
      "cvr>capabilities>cvr",
      "capabilities>cri>cvr>capabilities",
      // B62: store leaf shortens stranglers via capabilities→migration.
      "engines>discovery>capabilities>cri>migration>engines",
      "core>engines>discovery>capabilities>cri>migration>core",
      "core>engines>discovery>capabilities>cri>migration>infrastructure>core",
      "capabilities>cri>migration>capabilities",
      // B67: engines compat re-export ↔ capabilities (RES maturity leaf).
      "engines>capabilities>engines",
      "core>engines>capabilities>core",
      "core>engines>capabilities>cri>discovery>infrastructure>core",
      "core>engines>capabilities>cri>migration>core",
      "engines>capabilities>cri>migration>engines",
      // COMPLETION-01: core→capabilities tip-floor SoT imports.
      "core>capabilities>core",
      "core>capabilities>cri>discovery>infrastructure>core",
      "core>capabilities>cri>migration>core",
    ]);
  });

  it("enforces import-direction contracts against the live graph", () => {
    const result = scanBoundaries();
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
    expect(() => assertBoundaries(result)).not.toThrow();
  });

  it("records real ownership evidence paths for discovery (L-02)", () => {
    const discovery = PACKAGE_OWNERSHIP.find((p) => p.package === "discovery");
    expect(discovery).toBeTruthy();
    for (const ev of discovery!.evidence) {
      expect(fs.existsSync(path.join(process.cwd(), ev)), ev).toBe(true);
    }
  });

  it("keeps shared/domain non-empty after B02 (no empty placeholder tree)", () => {
    const evidenceDir = path.join(process.cwd(), "shared/domain/evidence");
    expect(fs.existsSync(evidenceDir)).toBe(true);
    const files = fs.readdirSync(evidenceDir).filter((f) => f.endsWith(".ts"));
    expect(files.length).toBeGreaterThanOrEqual(3);
  });
});
