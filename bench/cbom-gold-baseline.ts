/**
 * CBOM-EX-001 — gold-standard baseline freeze (product infrastructure).
 *
 * Machine-checks docs/cbom-gold/* against living PINNED.json, collector
 * registry, and BENCH-04 metrics. Does not authorize tip honesty land,
 * independent tooling Pass, or Model A/B merge.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { listCollectors } from "../capabilities/discovery/orchestrator";
import {
  CBOM_SCHEMA_PIN_1_7,
  DEFAULT_CBOM_SPEC_VERSION,
} from "../core/interop/cbom/types";

export const CBOM_GOLD_CYCLE_ID = "CBOM-EX-001" as const;

export const CBOM_GOLD_TREE = "docs/cbom-gold" as const;

export const CBOM_GOLD_BASELINE_PATH =
  "docs/cbom-gold/baseline.json" as const;

export const CBOM_GOLD_SEED_MANIFEST_PATH =
  "docs/cbom-gold/seed-manifest.json" as const;

export const CBOM_GOLD_PACK_DOCUMENTS = [
  "docs/cbom-gold/README.md",
  "docs/cbom-gold/capability-map.md",
  "docs/cbom-gold/corpus-contract.md",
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

/** Assert frozen baseline matches living product surfaces. */
export function assertCbomGoldBaselineConsistent(repoRoot: string): void {
  const baseline = loadCbomGoldBaseline(repoRoot);
  const pinned = loadPinnedMeta(repoRoot);
  const metrics = loadBench04Metrics(repoRoot);
  const seeds = loadCbomGoldSeedManifest(repoRoot);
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
  if (baseline.fixtureExpectations["synthetic-1.7-valid"] !== "accept") {
    throw new Error("gold baseline must expect synthetic-1.7-valid accept");
  }
  if (
    baseline.fixtureExpectations["synthetic-1.8-reject"] !==
    "reject-unsupported-spec"
  ) {
    throw new Error("gold baseline must expect synthetic-1.8-reject");
  }
  if (seeds.cycleId !== CBOM_GOLD_CYCLE_ID) {
    throw new Error("seed-manifest cycleId mismatch");
  }
  if (!seeds.gaps.includes("per-collector-cbom-property-bag-gold")) {
    throw new Error("seed-manifest must retain property-bag gold gap");
  }
}
