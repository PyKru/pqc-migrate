/**
 * CBOM gold-standard baseline freeze (product infrastructure).
 *
 * CBOM-EX-001: initial freeze. CBOM-EX-003: 7/7 fixture expectation bijection
 * + identity/evidence coverage contract. CBOM-EX-005: property-bag gold seed
 * (certificates + tls-endpoint). CBOM-EX-008: + ssh + tls-config property-bag.
 * CBOM-EX-010: + source-code + dependencies. CBOM-EX-012: + apache-tls + kubernetes-tls.
 * CBOM-EX-014: + pkcs12 + passive-network (jwks remaining; no JWKS reopen).
 * CBOM-EX-016: + synthetic COLLECT-05 multi-slot gold (not invent on real-discovery).
 * Machine-checks docs/cbom-gold/* against living PINNED.json, collector registry,
 * BENCH-04 metrics/manifest.
 * Does not authorize tip honesty land, independent tooling Pass, or Model A/B merge.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { listCollectors } from "../capabilities/discovery/orchestrator";
import {
  CBOM_SCHEMA_PIN_1_7,
  DEFAULT_CBOM_SPEC_VERSION,
} from "../core/interop/cbom/types";

export const CBOM_GOLD_CYCLE_ID = "CBOM-EX-016" as const;

export const CBOM_GOLD_TREE = "docs/cbom-gold" as const;

export const CBOM_GOLD_BASELINE_PATH =
  "docs/cbom-gold/baseline.json" as const;

export const CBOM_GOLD_SEED_MANIFEST_PATH =
  "docs/cbom-gold/seed-manifest.json" as const;

export const CBOM_GOLD_IDENTITY_CONTRACT_PATH =
  "docs/cbom-gold/identity-evidence-contract.md" as const;

export const CBOM_GOLD_PROPERTY_BAG_CONTRACT_PATH =
  "docs/cbom-gold/property-bag-contract.md" as const;

export const CBOM_GOLD_PACK_DOCUMENTS = [
  "docs/cbom-gold/README.md",
  "docs/cbom-gold/capability-map.md",
  "docs/cbom-gold/corpus-contract.md",
  CBOM_GOLD_IDENTITY_CONTRACT_PATH,
  CBOM_GOLD_PROPERTY_BAG_CONTRACT_PATH,
  CBOM_GOLD_BASELINE_PATH,
  CBOM_GOLD_SEED_MANIFEST_PATH,
] as const;

export const CBOM_GOLD_NON_CLAIMS = [
  "not_tip_honesty_approved",
  "not_independent_tooling_pass",
  "not_continuous_ingestion_ready",
  "not_softhsm_hardware",
  "not_model_ab_merged",
  "not_cyclonedx_as_domain_model",
  "not_per_collector_property_bag_gold_complete",
  "not_real_discovery_collect05_complete",
] as const;

export interface CbomGoldBaseline {
  cycleId: string;
  mission: string;
  frozenAt: string;
  auditParentSha: string;
  note: string;
  schema: {
    defaultExportSpecVersion: string;
    schemaPin: string;
    supportedSpecVersions: string[];
    pinnedPath: string;
  };
  domain: {
    modelBInventorySoT: string;
    cycloneDxInteropOnly: boolean;
    adr0002ModelABMerge: string;
  };
  collectors: string[];
  bench04BaselineMetrics: {
    fixturesAttempted: number;
    schemaConformanceRate: number;
    importExportSuccessRate: number;
    meanSemanticPreservationScore: number;
    dataLossEventCount: number;
    unsupportedFieldEventCount: number;
    determinismPassRate: number;
    independentToolingCompatibility: string;
  };
  fixtureExpectations: Record<string, string>;
  holds: {
    tipHonestyLand: string;
    independentToolingCompatibility: string;
    continuousIngestionReady: boolean;
    softHsmIsHardware: boolean;
    privateKeysInCbom: boolean;
  };
}

export interface CbomGoldSeedManifest {
  cycleId: string;
  role: string;
  seeds: Array<{ id: string; kind: string; path: string }>;
  gaps: string[];
}

export interface Bench04FixtureManifestEntry {
  id: string;
  expectedOutcome: string;
  path: string;
}

function readJson<T>(repoRoot: string, rel: string): T {
  return JSON.parse(readFileSync(path.join(repoRoot, rel), "utf8")) as T;
}

export function loadCbomGoldBaseline(repoRoot: string): CbomGoldBaseline {
  return readJson<CbomGoldBaseline>(repoRoot, CBOM_GOLD_BASELINE_PATH);
}

export function loadCbomGoldSeedManifest(
  repoRoot: string,
): CbomGoldSeedManifest {
  return readJson<CbomGoldSeedManifest>(repoRoot, CBOM_GOLD_SEED_MANIFEST_PATH);
}

export function loadPinnedMeta(repoRoot: string): {
  schemaPin: string;
  supportedSpecVersions: string[];
  specVersion: string;
} {
  return readJson(repoRoot, "core/interop/cbom/schemas/PINNED.json");
}

export function loadBench04Metrics(repoRoot: string): {
  fixturesAttempted: number;
  schemaConformanceRate: number;
  importExportSuccessRate: number;
  meanSemanticPreservationScore: number;
  dataLossEventCount: number;
  unsupportedFieldEventCount: number;
  determinismPassRate: number;
  independentToolingCompatibility: string;
} {
  return readJson(repoRoot, "docs/bench-04/metrics.json");
}

export function loadBench04FixtureManifest(
  repoRoot: string,
): Bench04FixtureManifestEntry[] {
  const raw = readJson<{ fixtures: Bench04FixtureManifestEntry[] }>(
    repoRoot,
    "docs/bench-04/fixture-manifest.json",
  );
  return raw.fixtures;
}

/**
 * Assert frozen baseline matches living product surfaces.
 * CBOM-EX-003: fixtureExpectations must be a bijection with living manifest.
 */
export function assertCbomGoldBaselineConsistent(repoRoot: string): void {
  const baseline = loadCbomGoldBaseline(repoRoot);
  const pinned = loadPinnedMeta(repoRoot);
  const metrics = loadBench04Metrics(repoRoot);
  const seeds = loadCbomGoldSeedManifest(repoRoot);
  const fixtures = loadBench04FixtureManifest(repoRoot);
  const collectors = listCollectors().map((c) => c.id);

  if (baseline.cycleId !== CBOM_GOLD_CYCLE_ID) {
    throw new Error(`baseline cycleId must be ${CBOM_GOLD_CYCLE_ID}`);
  }
  if (baseline.schema.schemaPin !== pinned.schemaPin) {
    throw new Error(
      `baseline schemaPin ${baseline.schema.schemaPin} != PINNED ${pinned.schemaPin}`,
    );
  }
  if (baseline.schema.schemaPin !== CBOM_SCHEMA_PIN_1_7) {
    throw new Error(`baseline schemaPin must match CBOM_SCHEMA_PIN_1_7`);
  }
  if (baseline.schema.defaultExportSpecVersion !== DEFAULT_CBOM_SPEC_VERSION) {
    throw new Error(
      `baseline defaultExportSpecVersion must match DEFAULT_CBOM_SPEC_VERSION`,
    );
  }
  if (
    JSON.stringify(baseline.schema.supportedSpecVersions) !==
    JSON.stringify(pinned.supportedSpecVersions)
  ) {
    throw new Error("baseline supportedSpecVersions must match PINNED.json");
  }
  if (!baseline.domain.cycloneDxInteropOnly) {
    throw new Error("baseline must keep cycloneDxInteropOnly=true");
  }
  if (baseline.domain.adr0002ModelABMerge !== "NOT_IMPLEMENTED") {
    throw new Error("ADR 0002 merge must remain NOT_IMPLEMENTED in baseline");
  }
  if (JSON.stringify(baseline.collectors) !== JSON.stringify(collectors)) {
    throw new Error(
      `baseline collectors drift vs listCollectors(): ${JSON.stringify(collectors)}`,
    );
  }

  const m = baseline.bench04BaselineMetrics;
  for (const key of Object.keys(m) as Array<keyof typeof m>) {
    if (m[key] !== metrics[key as keyof typeof metrics]) {
      throw new Error(
        `bench04BaselineMetrics.${String(key)} drift vs docs/bench-04/metrics.json`,
      );
    }
  }

  if (baseline.holds.tipHonestyLand !== "NOT APPROVED") {
    throw new Error("tip honesty land must remain NOT APPROVED");
  }
  if (baseline.holds.independentToolingCompatibility !== "NE") {
    throw new Error("independent tooling must remain NE");
  }
  if (baseline.holds.softHsmIsHardware !== false) {
    throw new Error("SoftHSM≠hardware hold violated");
  }
  if (baseline.holds.privateKeysInCbom !== false) {
    throw new Error("private keys must never be claimed in CBOM baseline");
  }

  // L-PARTIAL-EXPECTATIONS closure: bijection with living fixture-manifest.
  const expectedIds = Object.keys(baseline.fixtureExpectations).sort();
  const livingIds = fixtures.map((f) => f.id).sort();
  if (JSON.stringify(expectedIds) !== JSON.stringify(livingIds)) {
    throw new Error(
      `fixtureExpectations ids must match living manifest (got ${expectedIds.join(",")} vs ${livingIds.join(",")})`,
    );
  }
  for (const f of fixtures) {
    if (baseline.fixtureExpectations[f.id] !== f.expectedOutcome) {
      throw new Error(
        `fixtureExpectations[${f.id}] expected ${f.expectedOutcome}, got ${baseline.fixtureExpectations[f.id]}`,
      );
    }
  }
  if (expectedIds.length !== metrics.fixturesAttempted) {
    throw new Error(
      `fixtureExpectations count ${expectedIds.length} != fixturesAttempted ${metrics.fixturesAttempted}`,
    );
  }

  if (seeds.cycleId !== CBOM_GOLD_CYCLE_ID) {
    throw new Error("seed-manifest cycleId mismatch");
  }
  if (!seeds.gaps.includes("per-collector-cbom-property-bag-gold-remaining")) {
    throw new Error(
      "seed-manifest must retain remaining collectors property-bag gold gap",
    );
  }
  if (!seeds.gaps.includes("real-discovery-cbom-collect-05-slots")) {
    throw new Error(
      "seed-manifest must retain real-discovery COLLECT-05 slots gap",
    );
  }
  if (!seeds.seeds.some((s) => s.id === "identity-evidence-contract")) {
    throw new Error("seed-manifest must point at identity-evidence-contract");
  }
  if (!seeds.seeds.some((s) => s.id === "property-bag-gold-v1")) {
    throw new Error("seed-manifest must point at property-bag-gold-v1");
  }
}
