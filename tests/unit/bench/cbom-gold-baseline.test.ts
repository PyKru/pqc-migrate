/**
 * CBOM gold baseline locks (EX-001 + EX-003 L-PARTIAL + EX-005 property-bag seed).
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  CBOM_GOLD_CYCLE_ID,
  CBOM_GOLD_IDENTITY_CONTRACT_PATH,
  CBOM_GOLD_NON_CLAIMS,
  CBOM_GOLD_PACK_DOCUMENTS,
  assertCbomGoldBaselineConsistent,
  loadBench04FixtureManifest,
  loadCbomGoldBaseline,
  loadCbomGoldSeedManifest,
} from "../../../bench/cbom-gold-baseline";
import { CBOM_SCHEMA_PIN_1_7, DEFAULT_CBOM_SPEC_VERSION } from "../../../core/interop/cbom/types";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("CBOM gold baseline", () => {
  it("pack documents exist", () => {
    for (const rel of CBOM_GOLD_PACK_DOCUMENTS) {
      expect(existsSync(path.join(REPO, rel)), rel).toBe(true);
    }
  });

  it("baseline matches living PINNED + collectors + BENCH-04 metrics", () => {
    expect(() => assertCbomGoldBaselineConsistent(REPO)).not.toThrow();
    const baseline = loadCbomGoldBaseline(REPO);
    expect(baseline.cycleId).toBe(CBOM_GOLD_CYCLE_ID);
    expect(baseline.schema.schemaPin).toBe(CBOM_SCHEMA_PIN_1_7);
    expect(baseline.schema.defaultExportSpecVersion).toBe(
      DEFAULT_CBOM_SPEC_VERSION,
    );
    expect(baseline.collectors).toHaveLength(11);
    expect(baseline.holds.tipHonestyLand).toBe("NOT APPROVED");
  });

  it("L-PARTIAL-EXPECTATIONS closed: 7/7 fixtureExpectations bijection", () => {
    const baseline = loadCbomGoldBaseline(REPO);
    const fixtures = loadBench04FixtureManifest(REPO);
    expect(Object.keys(baseline.fixtureExpectations)).toHaveLength(7);
    expect(fixtures).toHaveLength(7);
    for (const f of fixtures) {
      expect(baseline.fixtureExpectations[f.id]).toBe(f.expectedOutcome);
    }
  });

  it("seed manifest retains gaps and points at living trees", () => {
    const seeds = loadCbomGoldSeedManifest(REPO);
    expect(seeds.gaps).toContain(
      "per-collector-cbom-property-bag-gold-remaining",
    );
    expect(seeds.gaps).not.toContain("per-collector-cbom-property-bag-gold");
    expect(seeds.gaps).toContain("real-discovery-cbom-collect-05-slots");
    expect(seeds.seeds.some((s) => s.id === "property-bag-gold-v1")).toBe(true);
    for (const seed of seeds.seeds) {
      expect(existsSync(path.join(REPO, seed.path)), seed.path).toBe(true);
    }
  });

  it("identity/evidence contract forbids invent and notes real-discovery gap", () => {
    const contract = readRepo(CBOM_GOLD_IDENTITY_CONTRACT_PATH);
    expect(contract).toContain("NOT APPROVED");
    expect(contract).toMatch(/no.*evidence\.\{i\}/i);
    expect(contract).toMatch(/private/i);
    expect(contract).toMatch(/collect05-multi-slot-v1/);
    expect(contract).toMatch(/real-discovery-cbom/);
    expect(CBOM_GOLD_NON_CLAIMS).toContain("not_real_discovery_collect05_complete");
  });

  it("non-claims forbid CycloneDX-as-domain and tip honesty invent", () => {
    expect(CBOM_GOLD_NON_CLAIMS).toContain("not_cyclonedx_as_domain_model");
    expect(CBOM_GOLD_NON_CLAIMS).toContain("not_tip_honesty_approved");
    const readme = readRepo("docs/cbom-gold/README.md");
    expect(readme).toContain("NOT APPROVED");
    expect(readme).toMatch(/not.*CycloneDX/i);
  });
});

describe("L-BENCH-04-STALE-NARRATIVE hygiene", () => {
  it("executive summary matches living 1.7 accept / 1.8 reject", () => {
    const summary = readRepo("docs/bench-04/executive-summary.md");
    expect(summary).toMatch(/Fixtures attempted\s*\|\s*7\b/);
    expect(summary).toMatch(/accept 1\.7/i);
    expect(summary).toMatch(/reject 1\.8/i);
    expect(summary).not.toMatch(/reject 1\.7/i);
    expect(summary).toContain("NOT APPROVED");
  });

  it("failure analysis names synthetic-1.8-reject, not 1.7-reject", () => {
    const failure = readRepo("docs/bench-04/failure-analysis.md");
    expect(failure).toContain("synthetic-1.8-reject");
    expect(failure).toContain("synthetic-1.7-valid");
    expect(failure).not.toContain("synthetic-1.7-reject");
    expect(failure).toMatch(/7\/7/);
  });

  it("BENCH-01 interop report no longer claims 1.7 unsupported", () => {
    const report = readRepo(
      "docs/benchmarks/cri-bench-01/interoperability-report.md",
    );
    expect(report).toMatch(/\*\*1\.7\*\*.*(Supported|supported|Pass)/);
    expect(report).not.toMatch(
      /\|\s*\*\*1\.7\*\*\s*\|\s*\*\*Not supported\*\*/,
    );
  });
});
