/**
 * CBOM-EX-005 / CBOM-EX-008 / CBOM-EX-010 / CBOM-EX-012 / CBOM-EX-014 /
 * CBOM-EX-016 — Per-collector CBOM property-bag gold.
 *
 * EX-005: certificates + tls-endpoint. EX-008: + ssh + tls-config.
 * EX-010: + source-code + dependencies. EX-012: + apache-tls + kubernetes-tls.
 * EX-014: + pkcs12 + passive-network (no JWKS reopen; local telemetry only;
 * never private-key export).
 * EX-016: + synthetic COLLECT-05 multi-slot fixture (does not invent slots on
 * living real-discovery-cbom).
 * Scores B→wire without inventing remaining collectors, nginx-tls invent,
 * COLLECT-05 on real-discovery-cbom, runtime-use invent, or Model B reconstruct.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  DISCOVERY_PACKAGE_VERSION,
  DISCOVERY_SCHEMA_VERSION,
  discoveryInventoryToCbom,
} from "../capabilities/discovery";
import type {
  CryptographicAsset,
  CryptographicRole,
  DiscoveryEvidence,
  DiscoveryRunResult,
  ObservationKind,
} from "../capabilities/discovery/types";
import type { CbomComponent, CbomDocument } from "../core/interop/cbom/types";

export const CBOM_PROPERTY_BAG_GOLD_CYCLE_ID = "CBOM-EX-016" as const;

/** Literal RegExp map for gold forbidden patterns (Semgrep-safe; no dynamic RegExp). */
const GLOBAL_FORBIDDEN_LITERALS: Readonly<Record<string, RegExp>> = {
  "BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY":
    /BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY/i,
};

function matchesGlobalForbiddenPattern(pat: string, haystack: string): boolean {
  const literal = GLOBAL_FORBIDDEN_LITERALS[pat];
  if (literal) return literal.test(haystack);
  // Unknown fixture pattern: substring match only (no dynamic RegExp).
  return haystack.toLowerCase().includes(pat.toLowerCase());
}

export const CBOM_PROPERTY_BAG_FIXTURE_IDS = [
  "cert-tls-pair-v1",
  "ssh-tls-config-pair-v1",
  "source-deps-pair-v1",
  "apache-k8s-tls-pair-v1",
  "pkcs12-passive-pair-v1",
  "collect05-multi-slot-v1",
] as const;

export const CBOM_PROPERTY_BAG_COLLECTORS_SEEDED = [
  "certificates",
  "tls-endpoint",
  "ssh",
  "tls-config",
  "source-code",
  "dependencies",
  "apache-tls",
  "kubernetes-tls",
  "pkcs12",
  "passive-network",
] as const;

export interface PropertyBagEvidenceSeed {
  collectorId: string;
  sourceReference: string;
  confidence: number;
  confidenceBand?: string;
  observationKind?: ObservationKind;
  method?: DiscoveryEvidence["method"];
}

export interface PropertyBagAssetSeed {
  assetId: string;
  assetType: CryptographicAsset["assetType"];
  algorithm?: string;
  signatureAlgorithm?: string;
  subject?: string;
  issuer?: string;
  negotiatedKeyExchange?: string;
  endpoint?: string;
  protocol?: string;
  protocolVersion?: string;
  roles: CryptographicRole[];
  discoverySources: string[];
  observationIds: string[];
  observationKind: ObservationKind;
  quantumClassification: CryptographicAsset["quantumClassification"];
  migrationPriority: number;
  classificationReasons: string[];
  relatedAssetIds?: string[];
  evidence: PropertyBagEvidenceSeed[];
}

export interface PropertyBagInventoryFixture {
  id: string;
  note?: string;
  assets: PropertyBagAssetSeed[];
}

export interface PropertyBagAssetExpectation {
  assetId: string;
  wireAssetType: string;
  requiredExact: Record<string, string>;
  requiredPresent?: string[];
  forbiddenExact?: Record<string, string>;
  requiredDependsOnContains?: string[];
  minEvidenceSlots?: number;
}

export interface PropertyBagExpectationDoc {
  fixtureId: string;
  cycleId: string;
  scoringPath: string;
  collectorsCovered: string[];
  assets: PropertyBagAssetExpectation[];
  globalForbiddenPatterns?: string[];
}

export type PropertyBagFindingKind = "tp" | "fn" | "fp";

export interface PropertyBagFinding {
  kind: PropertyBagFindingKind;
  assetId: string;
  axis: string;
  detail: string;
}

export interface PropertyBagScoreReport {
  cycleId: typeof CBOM_PROPERTY_BAG_GOLD_CYCLE_ID;
  fixtureId: string;
  ok: boolean;
  tp: number;
  fn: number;
  fp: number;
  findings: PropertyBagFinding[];
}

function readJson<T>(repoRoot: string, rel: string): T {
  return JSON.parse(readFileSync(path.join(repoRoot, rel), "utf8")) as T;
}

function digest(n: number): string {
  return n.toString(16).padStart(2, "0").repeat(32);
}

function expandEvidence(
  seed: PropertyBagEvidenceSeed,
  fixtureId: string,
  index: number,
): DiscoveryEvidence {
  return {
    collectorId: seed.collectorId,
    collectorVersion: "0.1.0",
    runId: `run-${fixtureId}`,
    observedAt: `2026-01-01T00:00:0${index}.000Z`,
    scopeId: `scope-${fixtureId}`,
    method: seed.method ?? "filesystem",
    observationKind: seed.observationKind ?? "DIRECTLY_OBSERVED",
    sourceReference: seed.sourceReference,
    contentFingerprint: digest(4 + index),
    confidence: seed.confidence,
    confidenceBand: seed.confidenceBand,
  };
}

export function expandPropertyBagInventory(
  fixture: PropertyBagInventoryFixture,
): DiscoveryRunResult {
  const assets: CryptographicAsset[] = fixture.assets.map((a) => ({
    assetId: a.assetId,
    assetType: a.assetType,
    algorithm: a.algorithm,
    signatureAlgorithm: a.signatureAlgorithm,
    subject: a.subject,
    issuer: a.issuer,
    negotiatedKeyExchange: a.negotiatedKeyExchange,
    endpoint: a.endpoint,
    protocol: a.protocol,
    protocolVersion: a.protocolVersion,
    roles: a.roles,
    discoverySources: a.discoverySources,
    firstObservedAt: "2026-01-01T00:00:00.000Z",
    lastObservedAt: "2026-01-01T00:00:02.000Z",
    evidence: a.evidence.map((e, i) => expandEvidence(e, fixture.id, i)),
    observationIds: a.observationIds,
    observationKind: a.observationKind,
    quantumClassification: a.quantumClassification,
    migrationPriority: a.migrationPriority,
    classificationReasons: a.classificationReasons,
    relatedAssetIds: a.relatedAssetIds ?? [],
  }));

  const byType: Record<string, number> = {};
  for (const a of assets) {
    byType[a.assetType] = (byType[a.assetType] ?? 0) + 1;
  }
  const includeCollectors = [
    ...new Set(assets.flatMap((a) => a.discoverySources)),
  ].sort();

  return {
    kind: "pqc-migrate-discovery-inventory",
    schemaVersion: DISCOVERY_SCHEMA_VERSION,
    packageVersion: DISCOVERY_PACKAGE_VERSION,
    runId: `run-${fixture.id}`,
    startedAt: "2026-01-01T00:00:00.000Z",
    finishedAt: "2026-01-01T00:00:03.000Z",
    scope: {
      scopeId: `scope-${fixture.id}`,
      filesystemRoots: [],
      passiveTelemetryRoots: [],
      tlsEndpoints: [],
      maxFileBytes: 1_000_000,
      maxFiles: 100,
      maxDepth: 8,
      concurrency: 1,
      timeoutMs: 5_000,
      followSymlinks: false,
      includeCollectors,
      maxPassiveRecords: 0,
    },
    assets,
    failures: [],
    summary: {
      totalAssets: assets.length,
      byType,
      quantumVulnerable: assets.filter(
        (a) => a.quantumClassification === "QUANTUM_VULNERABLE",
      ).length,
      quantumResistant: 0,
      inferredOnly: 0,
      collectorFailures: 0,
    },
    limitations: [`synthetic ${CBOM_PROPERTY_BAG_GOLD_CYCLE_ID} fixture`],
  };
}

function propMap(component: CbomComponent): Map<string, string> {
  const m = new Map<string, string>();
  for (const p of component.properties ?? []) {
    m.set(p.name, p.value);
  }
  return m;
}

function countEvidenceSlots(props: Map<string, string>): number {
  const idxs = new Set<number>();
  for (const name of props.keys()) {
    const m = /^pqcmigrate:evidence\.(\d+)\./.exec(name);
    if (m) idxs.add(Number(m[1]));
  }
  return idxs.size;
}

function scoreAsset(
  exp: PropertyBagAssetExpectation,
  component: CbomComponent | undefined,
  doc: CbomDocument,
): PropertyBagFinding[] {
  const findings: PropertyBagFinding[] = [];
  const id = exp.assetId;
  if (!component) {
    findings.push({
      kind: "fn",
      assetId: id,
      axis: "component",
      detail: "missing discovery component for assetId",
    });
    return findings;
  }

  const wireType = component.cryptoProperties?.assetType ?? "";
  if (wireType === exp.wireAssetType) {
    findings.push({
      kind: "tp",
      assetId: id,
      axis: "wireAssetType",
      detail: wireType,
    });
  } else {
    findings.push({
      kind: "fn",
      assetId: id,
      axis: "wireAssetType",
      detail: `expected ${exp.wireAssetType} got ${wireType || "∅"}`,
    });
  }

  const props = propMap(component);
  for (const [name, expected] of Object.entries(exp.requiredExact)) {
    const actual = props.get(name);
    if (actual === expected) {
      findings.push({ kind: "tp", assetId: id, axis: name, detail: actual });
    } else {
      findings.push({
        kind: "fn",
        assetId: id,
        axis: name,
        detail: `expected ${expected} got ${actual ?? "∅"}`,
      });
    }
  }

  for (const name of exp.requiredPresent ?? []) {
    const actual = props.get(name);
    if (actual !== undefined && actual !== "") {
      findings.push({ kind: "tp", assetId: id, axis: name, detail: "present" });
    } else {
      findings.push({
        kind: "fn",
        assetId: id,
        axis: name,
        detail: "missing requiredPresent",
      });
    }
  }

  for (const [name, rule] of Object.entries(exp.forbiddenExact ?? {})) {
    if (props.has(name)) {
      findings.push({
        kind: "fp",
        assetId: id,
        axis: name,
        detail: `forbidden prop present (${rule}) value=${props.get(name)}`,
      });
    } else {
      findings.push({
        kind: "tp",
        assetId: id,
        axis: `forbidden:${name}`,
        detail: "absent",
      });
    }
  }

  const minSlots = exp.minEvidenceSlots ?? 0;
  const slots = countEvidenceSlots(props);
  if (slots >= minSlots) {
    findings.push({
      kind: "tp",
      assetId: id,
      axis: "evidenceSlots",
      detail: String(slots),
    });
  } else {
    findings.push({
      kind: "fn",
      assetId: id,
      axis: "evidenceSlots",
      detail: `expected ≥${minSlots} got ${slots}`,
    });
  }

  if (exp.requiredDependsOnContains?.length) {
    const dep = doc.dependencies?.find((d) => d.ref === component["bom-ref"]);
    const dependsOn = dep?.dependsOn ?? [];
    for (const need of exp.requiredDependsOnContains) {
      if (dependsOn.includes(need)) {
        findings.push({
          kind: "tp",
          assetId: id,
          axis: `dependsOn:${need}`,
          detail: "present",
        });
      } else {
        findings.push({
          kind: "fn",
          assetId: id,
          axis: `dependsOn:${need}`,
          detail: `missing in ${dependsOn.join(",") || "∅"}`,
        });
      }
    }
  }

  return findings;
}

export function loadPropertyBagInventoryFixture(
  repoRoot: string,
  fixtureId: string,
): PropertyBagInventoryFixture {
  return readJson(
    repoRoot,
    `docs/cbom-gold/fixtures/${fixtureId}.json`,
  );
}

export function loadPropertyBagExpectation(
  repoRoot: string,
  fixtureId: string,
): PropertyBagExpectationDoc {
  return readJson(repoRoot, `docs/cbom-gold/expected/${fixtureId}.json`);
}

export function scorePropertyBagGoldFixture(
  repoRoot: string,
  fixtureId: string,
): PropertyBagScoreReport {
  const inventoryFixture = loadPropertyBagInventoryFixture(repoRoot, fixtureId);
  const expected = loadPropertyBagExpectation(repoRoot, fixtureId);
  if (expected.cycleId !== CBOM_PROPERTY_BAG_GOLD_CYCLE_ID) {
    throw new Error(
      `expected cycleId ${CBOM_PROPERTY_BAG_GOLD_CYCLE_ID}, got ${expected.cycleId}`,
    );
  }
  if (expected.fixtureId !== fixtureId) {
    throw new Error(
      `expectation fixtureId ${expected.fixtureId} != ${fixtureId}`,
    );
  }
  if (expected.scoringPath !== "B→wire") {
    throw new Error(`scoringPath must be B→wire, got ${expected.scoringPath}`);
  }

  const inventory = expandPropertyBagInventory(inventoryFixture);
  const doc = discoveryInventoryToCbom(inventory);
  const exportJson = JSON.stringify(doc);
  const byBomRef = new Map(
    (doc.components ?? [])
      .filter((c) => c["bom-ref"]?.startsWith("pqcmigrate:discovery:"))
      .map((c) => [c["bom-ref"]!, c] as const),
  );

  const findings: PropertyBagFinding[] = [];
  for (const exp of expected.assets) {
    const bomRef = `pqcmigrate:discovery:${exp.assetId}`;
    findings.push(...scoreAsset(exp, byBomRef.get(bomRef), doc));
  }

  for (const pat of expected.globalForbiddenPatterns ?? []) {
    // COMPLETION-01 / Semgrep: never `new RegExp(variable)`. Fixture patterns
    // use literal RegExp or case-insensitive substring fallback.
    const matched = matchesGlobalForbiddenPattern(pat, exportJson);
    if (matched) {
      findings.push({
        kind: "fp",
        assetId: "*",
        axis: "globalForbiddenPatterns",
        detail: `matched ${pat}`,
      });
    } else {
      findings.push({
        kind: "tp",
        assetId: "*",
        axis: "globalForbiddenPatterns",
        detail: `clean vs ${pat}`,
      });
    }
  }

  const tp = findings.filter((f) => f.kind === "tp").length;
  const fn = findings.filter((f) => f.kind === "fn").length;
  const fp = findings.filter((f) => f.kind === "fp").length;
  return {
    cycleId: CBOM_PROPERTY_BAG_GOLD_CYCLE_ID,
    fixtureId,
    ok: fn === 0 && fp === 0,
    tp,
    fn,
    fp,
    findings,
  };
}

export function assertPropertyBagGoldConsistent(repoRoot: string): void {
  for (const id of CBOM_PROPERTY_BAG_FIXTURE_IDS) {
    const report = scorePropertyBagGoldFixture(repoRoot, id);
    if (!report.ok) {
      const bad = report.findings.filter((f) => f.kind !== "tp");
      throw new Error(
        `property-bag gold ${id} failed: ${JSON.stringify(bad, null, 2)}`,
      );
    }
  }
}
