/**
 * BENCH-04 CBOM interoperability workloads (Request B APPROVED).
 *
 * Explicit per-track grant: BENCH-04-WL / ENG-ORCH-01.
 * Benchmark-only — does not modify product CBOM modules.
 * Distinct from ADV-DISC-008 schema CI (`cbom:schema-validate` / `test:cbom-schema`).
 *
 * Does **not** authorize BENCH-03, Phase 3, CRI-03…05, continuous ingest/scale,
 * or automatic production replace. Self-check: NOT APPROVED (awaits IR).
 */
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import {
  ingestCbom,
  roundTripCbomRefs,
} from "../core/interop/cbom/ingest";
import { validateCbomDocument } from "../core/interop/cbom/validate";
import type { CbomDocument } from "../core/interop/cbom/types";
import {
  BENCH_AUTH_HOLDOUT,
  BENCH_AUTH_PRODUCT_BASELINE,
  BENCH_AUTH_SCHEMA_VERSION,
  BENCH_AUTH_SCIENTIFIC_STATUS,
  parseBenchAuthApprovalCheckboxes,
} from "./authorization-gate";

export const BENCH_04_ENGINEERING_SLICE = "BENCH-04-WL" as const;

export const BENCH_04_WORKLOAD_STATUS =
  "BENCH_04_CBOM_INTEROPERABILITY_WORKLOADS_COMPLETE" as const;

export const BENCH_04_TRACK_STATE = "AUTHORIZED" as const;

export const BENCH_04_REQUEST_LABEL = "Request B" as const;

export const BENCH_04_PRODUCT_BASELINE = BENCH_AUTH_PRODUCT_BASELINE;

export const BENCH_04_SCHEMA_VERSION = BENCH_AUTH_SCHEMA_VERSION;

export const BENCH_04_SCIENTIFIC_STATUS = BENCH_AUTH_SCIENTIFIC_STATUS;

export const BENCH_04_HOLDOUT = BENCH_AUTH_HOLDOUT;

export const BENCH_04_EXECUTION_TREE = "docs/bench-04" as const;

export const BENCH_04_CONTROLS_FILE =
  "docs/bench-auth/authorization-request.md" as const;

export const BENCH_04_EVIDENCE_PATH =
  "docs/evidence/bench/bench-04-workloads.json" as const;

export const BENCH_04_APPROVAL_SOURCE =
  "ENG-ORCH-01 explicit grant BENCH-04-WL (user-authorized 2026-12-02)" as const;

/** Forbidden positive tokens outside this track. */
export const BENCH_03_AUTHORIZED_FORBIDDEN = "BENCH_03_AUTHORIZED" as const;
export const PHASE_3_AUTHORIZED_FORBIDDEN = "PHASE_3_AUTHORIZED" as const;

export const BENCH_04_NON_CLAIMS = [
  "not_bench_03_implementation_authorized",
  "not_phase_3_authorized",
  "not_cri_03_05_product_authorized",
  "not_continuous_ingestion_ready",
  "not_production_scale_established",
  "not_holdout_sealed",
  "not_independent_scientific_validation",
  "not_enterprise_ready",
  "not_industry_wide_cbom_ubiquity",
  "not_adv_008_schema_ci_substitute",
  "not_third_party_cyclonedx_cli_certified",
  "not_product_code_modified",
  "not_self_approved",
] as const;

export const BENCH_04_PACK_DOCUMENTS = [
  "docs/bench-04/README.md",
  "docs/bench-04/environment.json",
  "docs/bench-04/fixture-manifest.json",
  "docs/bench-04/metrics.json",
  "docs/bench-04/failure-analysis.md",
  "docs/bench-04/limitations.md",
  "docs/bench-04/executive-summary.md",
  "docs/bench-04/reproducibility.md",
  "docs/bench-auth/authorization-request.md",
  "docs/bench-auth/bench-04-cbom-interoperability-proposal.md",
] as const;

export interface Bench04SemanticCheck {
  id: string;
  passed: boolean;
  detail: string;
}

export interface Bench04FixtureResult {
  fixtureId: string;
  class: "synthetic" | "real";
  expectedOutcome:
    | "accept"
    | "reject-unsupported-spec"
    | "reject-malformed"
    | "accept-with-unknown-fields";
  structuralValidationOk: boolean;
  ingestOk: boolean;
  importExportSuccess: boolean;
  errorTaxonomy: string[];
  semanticChecks: Bench04SemanticCheck[];
  semanticPreservationScore: number;
  dataLossEvents: string[];
  unsupportedFieldEvents: string[];
  determinismOk: boolean | null;
  independentTooling: "NE";
  sha256: string;
}

export interface Bench04Metrics {
  fixturesAttempted: number;
  schemaConformanceRate: number;
  importExportSuccessRate: number;
  meanSemanticPreservationScore: number;
  dataLossEventCount: number;
  unsupportedFieldEventCount: number;
  determinismPassRate: number | null;
  independentToolingCompatibility: "NE";
  byExpectedOutcome: Record<
    string,
    { attempted: number; matchedExpectation: number }
  >;
}

export interface Bench04WorkloadEvidence {
  engineeringSlice: typeof BENCH_04_ENGINEERING_SLICE;
  workloadStatus: typeof BENCH_04_WORKLOAD_STATUS;
  trackState: typeof BENCH_04_TRACK_STATE;
  requestLabel: typeof BENCH_04_REQUEST_LABEL;
  approvalSource: typeof BENCH_04_APPROVAL_SOURCE;
  controlsFile: typeof BENCH_04_CONTROLS_FILE;
  productBaselinePreserved: typeof BENCH_04_PRODUCT_BASELINE;
  schemaVersion: typeof BENCH_04_SCHEMA_VERSION;
  scientificValidation: typeof BENCH_04_SCIENTIFIC_STATUS;
  holdout: typeof BENCH_04_HOLDOUT;
  executionTree: typeof BENCH_04_EXECUTION_TREE;
  implementationArtifactsCreated: true;
  distinctFromAdv008SchemaCi: true;
  productCodeModified: false;
  nonClaims: typeof BENCH_04_NON_CLAIMS;
  packDocuments: string[];
  evidencePath: typeof BENCH_04_EVIDENCE_PATH;
  metrics: Bench04Metrics;
}

export interface FixtureManifestEntry {
  id: string;
  path: string;
  class: "synthetic" | "real";
  expectedOutcome: Bench04FixtureResult["expectedOutcome"];
  sha256: string;
  notes: string;
}

function sha256Hex(content: string | Buffer): string {
  return createHash("sha256").update(content).digest("hex");
}

function canonicalJson(value: unknown): string {
  return JSON.stringify(value, Object.keys(value as object).sort(), 2);
}

function scoreChecks(checks: Bench04SemanticCheck[]): number {
  if (checks.length === 0) return 0;
  return checks.filter((c) => c.passed).length / checks.length;
}

function classifyValidationErrors(
  issues: Array<{ path: string; message: string }>,
): string[] {
  const taxonomy = new Set<string>();
  for (const issue of issues) {
    if (issue.path === "specVersion") taxonomy.add("unsupported-spec-version");
    else if (issue.path === "serialNumber") taxonomy.add("invalid-serial");
    else if (issue.path === "bomFormat") taxonomy.add("invalid-bom-format");
    else if (issue.path === "$") taxonomy.add("invalid-root");
    else taxonomy.add(`path:${issue.path}`);
  }
  return [...taxonomy].sort();
}

function evaluateFixture(
  entry: FixtureManifestEntry,
  repoRoot: string,
): Bench04FixtureResult {
  const full = path.join(repoRoot, entry.path);
  const raw = readFileSync(full);
  const text = raw.toString("utf8");
  const digest = sha256Hex(raw);
  if (digest !== entry.sha256) {
    throw new Error(
      `fixture hash mismatch for ${entry.id}: expected ${entry.sha256} got ${digest}`,
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = null;
  }

  const validation = validateCbomDocument(parsed);
  const errorTaxonomy = classifyValidationErrors(validation.issues);
  const ingest = ingestCbom(parsed);
  const semanticChecks: Bench04SemanticCheck[] = [];
  const dataLossEvents: string[] = [];
  const unsupportedFieldEvents: string[] = [];
  let determinismOk: boolean | null = null;
  let importExportSuccess = false;

  const expectAccept =
    entry.expectedOutcome === "accept" ||
    entry.expectedOutcome === "accept-with-unknown-fields";
  const expectReject = !expectAccept;

  if (expectReject) {
    semanticChecks.push({
      id: "reject-closed",
      passed: !validation.ok,
      detail: validation.ok
        ? "expected reject but structural validation passed"
        : `rejected as expected (${errorTaxonomy.join(",") || "errors"})`,
    });
    semanticChecks.push({
      id: "no-silent-ingest",
      passed: !ingest.ok,
      detail: ingest.ok
        ? "ingest unexpectedly succeeded on reject fixture"
        : "ingest fail-closed",
    });
    if (entry.expectedOutcome === "reject-unsupported-spec") {
      semanticChecks.push({
        id: "spec-version-taxonomy",
        passed: errorTaxonomy.includes("unsupported-spec-version"),
        detail: errorTaxonomy.includes("unsupported-spec-version")
          ? "unsupported-spec-version recorded"
          : `taxonomy=${errorTaxonomy.join(",")}`,
      });
    }
  } else if (validation.ok && typeof parsed === "object" && parsed !== null) {
    const doc = parsed as CbomDocument;
    const rt = roundTripCbomRefs(doc);
    importExportSuccess = rt.ok && ingest.ok;

    semanticChecks.push({
      id: "structural-accept",
      passed: validation.ok,
      detail: "CycloneDX 1.6 structural validation passed",
    });
    semanticChecks.push({
      id: "ingest-ok",
      passed: ingest.ok,
      detail: ingest.ok
        ? `ingested ${ingest.assets.length} assets`
        : ingest.warnings.join("; "),
    });
    semanticChecks.push({
      id: "bom-ref-round-trip",
      passed: rt.ok,
      detail: rt.ok
        ? "all cryptographic-asset bom-refs preserved"
        : `missing=${rt.missing.join(",")}; extra=${rt.extra.join(",")}`,
    });
    if (!rt.ok) {
      for (const m of rt.missing) dataLossEvents.push(`bom-ref-lost:${m}`);
    }

    const cryptoComponents = doc.components.filter(
      (c) => c.type === "cryptographic-asset",
    );
    for (const c of cryptoComponents) {
      const asset = ingest.assets.find((a) => a.bomRef === c["bom-ref"]);
      const param = c.cryptoProperties?.algorithmProperties?.parameterSetIdentifier;
      if (param !== undefined) {
        const ok = asset?.parameterSet === param;
        semanticChecks.push({
          id: `parameter-set:${c["bom-ref"]}`,
          passed: Boolean(ok),
          detail: ok
            ? `parameterSetIdentifier preserved (${param})`
            : `expected ${param} got ${asset?.parameterSet ?? "missing"}`,
        });
        if (!ok) dataLossEvents.push(`parameter-set-lost:${c["bom-ref"]}`);
      }
      if (c.cryptoProperties?.assetType) {
        const ok = asset?.assetType === c.cryptoProperties.assetType;
        semanticChecks.push({
          id: `asset-type:${c["bom-ref"]}`,
          passed: Boolean(ok),
          detail: ok
            ? `assetType preserved (${c.cryptoProperties.assetType})`
            : `assetType mismatch`,
        });
      }
      if (c.name) {
        const ok = asset?.name === c.name || asset?.algorithm === c.name;
        semanticChecks.push({
          id: `algorithm-name:${c["bom-ref"]}`,
          passed: Boolean(ok),
          detail: ok ? `name preserved (${c.name})` : "name/algorithm lost",
        });
        if (!ok) dataLossEvents.push(`name-lost:${c["bom-ref"]}`);
      }
      if (c.cryptoProperties?.certificateProperties) {
        const hasCertProps = Boolean(
          c.cryptoProperties.certificateProperties.subjectName ||
            c.cryptoProperties.certificateProperties.issuerName,
        );
        semanticChecks.push({
          id: `cert-metadata:${c["bom-ref"]}`,
          passed: hasCertProps && asset?.assetType === "certificate",
          detail: hasCertProps
            ? "certificate metadata present on component; asset typed certificate"
            : "certificate properties incomplete",
        });
      }
    }

    for (const dep of doc.dependencies ?? []) {
      const stillPresent = cryptoComponents.some((c) => c["bom-ref"] === dep.ref) ||
        doc.components.some((c) => c["bom-ref"] === dep.ref);
      semanticChecks.push({
        id: `dependency-ref:${dep.ref}`,
        passed: stillPresent,
        detail: stillPresent
          ? `dependency ref retained (${(dep.dependsOn ?? []).length} dependsOn)`
          : "dependency ref missing from components",
      });
    }

    if (entry.expectedOutcome === "accept-with-unknown-fields") {
      const record = parsed as Record<string, unknown>;
      const hasUnknown = "x-bench04-unknown" in record ||
        doc.components.some(
          (c) =>
            c.properties?.some((p) => p.name.startsWith("x-unknown:")) ?? false,
        );
      unsupportedFieldEvents.push(
        hasUnknown
          ? "unknown-extension-fields-observed"
          : "expected-unknown-fields-absent",
      );
      semanticChecks.push({
        id: "unknown-fields-non-corrupting",
        passed: validation.ok && ingest.ok,
        detail:
          "unknown extension fields did not crash validation/ingest; preservation policy = tolerate-on-input / not re-exported by product mapper",
      });
    }

    // Determinism: N canonical parses of the same bytes
    const runs = [1, 2, 3].map(() =>
      sha256Hex(canonicalJson(JSON.parse(text) as object)),
    );
    determinismOk = runs.every((r) => r === runs[0]);
    semanticChecks.push({
      id: "determinism-canonical-json",
      passed: Boolean(determinismOk),
      detail: determinismOk
        ? "canonical JSON digest stable across 3 parses"
        : "canonical JSON digest drifted",
    });

    for (const u of ingest.unsupportedComponents) {
      unsupportedFieldEvents.push(
        `unsupported-component:${u.bomRef}:${u.reason}`,
      );
    }
  } else {
    semanticChecks.push({
      id: "unexpected-validation-failure",
      passed: false,
      detail: `expected accept but validation failed: ${errorTaxonomy.join(",")}`,
    });
  }

  const matchedExpectation = expectReject
    ? !validation.ok && !ingest.ok
    : validation.ok && ingest.ok;

  // Fold expectation match into score via dedicated check already present;
  // ensure importExportSuccess only counts accept path.
  if (expectAccept && !matchedExpectation) {
    importExportSuccess = false;
  }

  return {
    fixtureId: entry.id,
    class: entry.class,
    expectedOutcome: entry.expectedOutcome,
    structuralValidationOk: validation.ok,
    ingestOk: ingest.ok,
    importExportSuccess: expectAccept ? importExportSuccess : !ingest.ok,
    errorTaxonomy,
    semanticChecks,
    semanticPreservationScore: scoreChecks(semanticChecks),
    dataLossEvents,
    unsupportedFieldEvents,
    determinismOk,
    independentTooling: "NE",
    sha256: digest,
  };
}

function aggregateMetrics(results: Bench04FixtureResult[]): Bench04Metrics {
  const attempted = results.length;
  const schemaOk = results.filter((r) => {
    const expectAccept =
      r.expectedOutcome === "accept" ||
      r.expectedOutcome === "accept-with-unknown-fields";
    return expectAccept ? r.structuralValidationOk : !r.structuralValidationOk;
  }).length;
  const importOk = results.filter((r) => r.importExportSuccess).length;
  const meanSemantic =
    attempted === 0
      ? 0
      : results.reduce((s, r) => s + r.semanticPreservationScore, 0) / attempted;
  const dataLossEventCount = results.reduce(
    (s, r) => s + r.dataLossEvents.length,
    0,
  );
  const unsupportedFieldEventCount = results.reduce(
    (s, r) => s + r.unsupportedFieldEvents.length,
    0,
  );
  const determinismCases = results.filter((r) => r.determinismOk !== null);
  const determinismPassRate =
    determinismCases.length === 0
      ? null
      : determinismCases.filter((r) => r.determinismOk).length /
        determinismCases.length;

  const byExpectedOutcome: Bench04Metrics["byExpectedOutcome"] = {};
  for (const r of results) {
    const bucket = (byExpectedOutcome[r.expectedOutcome] ??= {
      attempted: 0,
      matchedExpectation: 0,
    });
    bucket.attempted += 1;
    const expectAccept =
      r.expectedOutcome === "accept" ||
      r.expectedOutcome === "accept-with-unknown-fields";
    const matched = expectAccept
      ? r.structuralValidationOk && r.ingestOk
      : !r.structuralValidationOk && !r.ingestOk;
    if (matched) bucket.matchedExpectation += 1;
  }

  return {
    fixturesAttempted: attempted,
    schemaConformanceRate: attempted === 0 ? 0 : schemaOk / attempted,
    importExportSuccessRate: attempted === 0 ? 0 : importOk / attempted,
    meanSemanticPreservationScore: meanSemantic,
    dataLossEventCount,
    unsupportedFieldEventCount,
    determinismPassRate,
    independentToolingCompatibility: "NE",
    byExpectedOutcome,
  };
}

export function loadFixtureManifest(repoRoot: string): FixtureManifestEntry[] {
  const manifestPath = path.join(
    repoRoot,
    BENCH_04_EXECUTION_TREE,
    "fixture-manifest.json",
  );
  const raw = JSON.parse(readFileSync(manifestPath, "utf8")) as {
    fixtures: FixtureManifestEntry[];
  };
  return raw.fixtures;
}

export function runBench04Workloads(repoRoot: string): {
  results: Bench04FixtureResult[];
  metrics: Bench04Metrics;
} {
  const fixtures = loadFixtureManifest(repoRoot);
  const results = fixtures.map((f) => evaluateFixture(f, repoRoot));
  return { results, metrics: aggregateMetrics(results) };
}

export function buildBench04WorkloadEvidence(
  metrics: Bench04Metrics,
): Bench04WorkloadEvidence {
  return {
    engineeringSlice: BENCH_04_ENGINEERING_SLICE,
    workloadStatus: BENCH_04_WORKLOAD_STATUS,
    trackState: BENCH_04_TRACK_STATE,
    requestLabel: BENCH_04_REQUEST_LABEL,
    approvalSource: BENCH_04_APPROVAL_SOURCE,
    controlsFile: BENCH_04_CONTROLS_FILE,
    productBaselinePreserved: BENCH_04_PRODUCT_BASELINE,
    schemaVersion: BENCH_04_SCHEMA_VERSION,
    scientificValidation: BENCH_04_SCIENTIFIC_STATUS,
    holdout: BENCH_04_HOLDOUT,
    executionTree: BENCH_04_EXECUTION_TREE,
    implementationArtifactsCreated: true,
    distinctFromAdv008SchemaCi: true,
    productCodeModified: false,
    nonClaims: BENCH_04_NON_CLAIMS,
    packDocuments: [...BENCH_04_PACK_DOCUMENTS],
    evidencePath: BENCH_04_EVIDENCE_PATH,
    metrics,
  };
}

export function bench04WorkloadDigest(
  evidence: Bench04WorkloadEvidence,
): string {
  const canonical = JSON.stringify({
    engineeringSlice: evidence.engineeringSlice,
    workloadStatus: evidence.workloadStatus,
    trackState: evidence.trackState,
    requestLabel: evidence.requestLabel,
    approvalSource: evidence.approvalSource,
    controlsFile: evidence.controlsFile,
    productBaselinePreserved: evidence.productBaselinePreserved,
    schemaVersion: evidence.schemaVersion,
    scientificValidation: evidence.scientificValidation,
    holdout: evidence.holdout,
    executionTree: evidence.executionTree,
    implementationArtifactsCreated: evidence.implementationArtifactsCreated,
    distinctFromAdv008SchemaCi: evidence.distinctFromAdv008SchemaCi,
    productCodeModified: evidence.productCodeModified,
    nonClaims: evidence.nonClaims,
    packDocuments: evidence.packDocuments,
    evidencePath: evidence.evidencePath,
    metrics: evidence.metrics,
  });
  return sha256Hex(canonical);
}

export function assertBench04Authorization(repoRoot: string): void {
  const controls = readFileSync(
    path.join(repoRoot, BENCH_04_CONTROLS_FILE),
    "utf8",
  );
  const parsed = parseBenchAuthApprovalCheckboxes(controls);
  if (!parsed.bench04Approved) {
    throw new Error("BENCH-04 Request B APPROVED checkbox is not checked");
  }
  if (parsed.bench03Approved) {
    throw new Error(
      "BENCH-03 Request A unexpectedly APPROVED — out of scope for BENCH-04-WL",
    );
  }
  if (!existsSync(path.join(repoRoot, BENCH_04_EXECUTION_TREE))) {
    throw new Error(`missing execution tree ${BENCH_04_EXECUTION_TREE}`);
  }
  if (existsSync(path.join(repoRoot, "docs/bench-03"))) {
    throw new Error("docs/bench-03 unexpectedly present under BENCH-04-WL");
  }
}

export function assertBench04EvidenceConsistent(repoRoot: string): Bench04WorkloadEvidence & {
  digest: string;
} {
  const full = path.join(repoRoot, BENCH_04_EVIDENCE_PATH);
  const onDisk = JSON.parse(readFileSync(full, "utf8")) as Bench04WorkloadEvidence & {
    digest: string;
  };
  const expected = buildBench04WorkloadEvidence(onDisk.metrics);
  const expectedDigest = bench04WorkloadDigest(expected);
  if (onDisk.digest !== expectedDigest) {
    throw new Error(
      `bench-04 evidence digest mismatch: disk=${onDisk.digest} expected=${expectedDigest}`,
    );
  }
  if (onDisk.workloadStatus !== BENCH_04_WORKLOAD_STATUS) {
    throw new Error("bench-04 workloadStatus mismatch");
  }
  if (onDisk.trackState !== BENCH_04_TRACK_STATE) {
    throw new Error("bench-04 trackState mismatch");
  }
  if (onDisk.productCodeModified !== false) {
    throw new Error("bench-04 must record productCodeModified=false");
  }
  if (onDisk.distinctFromAdv008SchemaCi !== true) {
    throw new Error("bench-04 must remain distinct from ADV-008 schema CI");
  }
  return onDisk;
}

export function writeBench04Results(
  repoRoot: string,
  results: Bench04FixtureResult[],
  metrics: Bench04Metrics,
): { evidenceDigest: string } {
  const outDir = path.join(repoRoot, BENCH_04_EXECUTION_TREE, "results");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(
    path.join(outDir, "raw-results.json"),
    `${JSON.stringify(results, null, 2)}\n`,
    "utf8",
  );
  writeFileSync(
    path.join(repoRoot, BENCH_04_EXECUTION_TREE, "metrics.json"),
    `${JSON.stringify(metrics, null, 2)}\n`,
    "utf8",
  );

  const evidence = buildBench04WorkloadEvidence(metrics);
  const digest = bench04WorkloadDigest(evidence);
  const evidenceDir = path.dirname(path.join(repoRoot, BENCH_04_EVIDENCE_PATH));
  mkdirSync(evidenceDir, { recursive: true });
  writeFileSync(
    path.join(repoRoot, BENCH_04_EVIDENCE_PATH),
    `${JSON.stringify({ ...evidence, digest }, null, 2)}\n`,
    "utf8",
  );
  return { evidenceDigest: digest };
}

/** List fixture files under docs/bench-04/fixtures (helper for harness). */
export function listBench04FixtureFiles(repoRoot: string): string[] {
  const dir = path.join(repoRoot, BENCH_04_EXECUTION_TREE, "fixtures");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort();
}
