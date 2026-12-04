/**
 * CRI-COLLECT-04 / 04A — Conformance harness runner.
 *
 * Offline only: no network, cloud APIs, credentials, or privileged ops.
 * Temp fixture roots are cleaned in try/finally (R5); only safe tmp prefixes.
 */

import { randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { apacheTlsCollector } from "../collectors/apache-tls";
import { certificatesCollector } from "../collectors/certificates";
import type { DiscoveryCollector } from "../collectors/contract";
import { dependenciesCollector } from "../collectors/dependencies";
import { kubernetesTlsCollector } from "../collectors/kubernetes-tls";
import { passiveNetworkCollector } from "../collectors/passive-network";
import { jwksCollector } from "../collectors/jwks";
import { pkcs12Collector } from "../collectors/pkcs12";
import { sourceCodeCollector } from "../collectors/source-code";
import { sshCollector } from "../collectors/ssh";
import { tlsConfigCollector } from "../collectors/tls-config";
import { tlsEndpointCollector } from "../collectors/tls-endpoint";
import { buildDiscoveryScope } from "../../capabilities/discovery/scope";
import { adapterFor, CONFORMANCE_ADAPTERS } from "./adapters/registry";
import {
  checkC1Determinism,
  checkC2Provenance,
  checkC3EvidenceIntegrity,
  checkC4EvidenceState,
  checkC5Confidence,
  checkC6SecretSafety,
  checkC7ResourceSafety,
  checkC8Idempotency,
  checkC9FailurePartial,
} from "./checks";
import type {
  AdapterFixture,
  CheckFinding,
  CollectorConformanceAdapter,
  CollectorContext,
  CollectorResult,
  ConformanceRunReport,
} from "./types";

const COLLECTOR_BY_ID: Record<string, DiscoveryCollector> = {
  certificates: certificatesCollector,
  pkcs12: pkcs12Collector,
  jwks: jwksCollector,
  "tls-endpoint": tlsEndpointCollector,
  "source-code": sourceCodeCollector,
  dependencies: dependenciesCollector,
  ssh: sshCollector,
  "kubernetes-tls": kubernetesTlsCollector,
  "tls-config": tlsConfigCollector,
  "apache-tls": apacheTlsCollector,
  "passive-network": passiveNetworkCollector,
};

const TMP_PREFIX = "cri-collect-04-";

/** Only delete harness temp roots under os.tmpdir() with our prefix (R5). */
export function assertSafeTempRoot(tmpRoot: string): void {
  const resolved = path.resolve(tmpRoot);
  const base = path.resolve(tmpdir());
  const rel = path.relative(base, resolved);
  if (
    !resolved.startsWith(base + path.sep) ||
    rel.startsWith("..") ||
    path.isAbsolute(rel) ||
    !path.basename(resolved).startsWith(TMP_PREFIX)
  ) {
    throw new Error(
      `refusing to delete non-harness temp root: ${resolved} (safe base=${base})`,
    );
  }
}

function cleanupTempRoot(tmpRoot: string): void {
  assertSafeTempRoot(tmpRoot);
  rmSync(tmpRoot, { recursive: true, force: false });
}

function makeCtx(
  fixture: AdapterFixture,
  opts?: {
    maxFileBytes?: number;
    includeEmpty?: boolean;
    oversizedOnly?: boolean;
  },
): CollectorContext {
  const roots =
    opts?.oversizedOnly && fixture.oversizedPath
      ? [path.dirname(fixture.oversizedPath)]
      : opts?.includeEmpty && fixture.emptyRoot
        ? [fixture.emptyRoot]
        : (fixture.filesystemRoots ?? []);

  const scope = buildDiscoveryScope({
    filesystemRoots: roots,
    passiveTelemetryRoots: fixture.passiveTelemetryRoots ?? [],
    includeCollectors: ["certificates"], // collect() uses ctx; include list unused here
    maxFileBytes: opts?.maxFileBytes ?? 2_000_000,
    maxFiles: 100,
    maxDepth: 6,
    timeoutMs: 2_000,
    concurrency: 1,
    maxPassiveRecords: 1_000,
  });
  return {
    scope,
    runId: randomUUID(),
    nowIso: "2026-12-03T00:00:00.000Z",
  };
}

async function invoke(
  adapter: CollectorConformanceAdapter,
  ctx: CollectorContext,
): Promise<CollectorResult> {
  if (adapter.mode === "shape-double") {
    if (!adapter.shapeCollect) {
      throw new Error(`shape-double adapter ${adapter.collectorId} missing shapeCollect`);
    }
    return adapter.shapeCollect(ctx);
  }
  const collector = COLLECTOR_BY_ID[adapter.collectorId];
  if (!collector) {
    throw new Error(`no SPI collector registered for ${adapter.collectorId}`);
  }
  return collector.collect(ctx);
}

async function invokeEmptyOrNoTargets(
  adapter: CollectorConformanceAdapter,
  fixture: AdapterFixture,
): Promise<CollectorResult> {
  if (adapter.collectorId === "tls-endpoint") {
    const scope = buildDiscoveryScope({
      filesystemRoots: [],
      tlsEndpoints: [],
      includeCollectors: ["tls-endpoint"],
    });
    return tlsEndpointCollector.collect({
      scope,
      runId: randomUUID(),
      nowIso: "2026-12-03T00:00:00.000Z",
    });
  }
  const ctx = makeCtx(fixture, { includeEmpty: true });
  // Ensure empty roots for FS collectors.
  if (fixture.emptyRoot) {
    ctx.scope.filesystemRoots = [fixture.emptyRoot];
    ctx.scope.passiveTelemetryRoots = adapter.collectorId === "passive-network"
      ? [fixture.emptyRoot]
      : [];
  }
  return invoke(adapter, ctx);
}

async function invokeOversized(
  adapter: CollectorConformanceAdapter,
  fixture: AdapterFixture,
): Promise<CollectorResult | null> {
  if (!fixture.oversizedPath) return null;
  const ctx = makeCtx(fixture, { maxFileBytes: 64, oversizedOnly: true });
  // Point roots at the directory containing the oversized file only.
  const dir = path.dirname(fixture.oversizedPath);
  if (adapter.collectorId === "passive-network") {
    ctx.scope.passiveTelemetryRoots = [dir];
    ctx.scope.filesystemRoots = [];
  } else {
    ctx.scope.filesystemRoots = [dir];
  }
  return invoke(adapter, ctx);
}

export async function runCollectorConformance(
  adapter: CollectorConformanceAdapter,
): Promise<ConformanceRunReport> {
  const tmpRoot = mkdtempSync(
    path.join(tmpdir(), `${TMP_PREFIX}${adapter.collectorId}-`),
  );
  let report: ConformanceRunReport | undefined;
  let cleanupError: string | undefined;
  try {
    const fixture = await adapter.prepareFixture(tmpRoot);
    const findings: CheckFinding[] = [];

    const ctxA = makeCtx(fixture, { maxFileBytes: 2_000_000 });
    if (adapter.collectorId === "passive-network") {
      ctxA.scope.filesystemRoots = [];
      ctxA.scope.passiveTelemetryRoots = fixture.passiveTelemetryRoots ?? [];
    }
    const resultA = await invoke(adapter, ctxA);
    const ctxB = makeCtx(fixture, { maxFileBytes: 2_000_000 });
    ctxB.scope.filesystemRoots = [...ctxA.scope.filesystemRoots];
    ctxB.scope.passiveTelemetryRoots = [...ctxA.scope.passiveTelemetryRoots];
    // Stable clock + distinct runId (observation ids must not include runId).
    ctxB.runId = randomUUID();
    const resultB = await invoke(adapter, ctxB);

    findings.push(checkC1Determinism(adapter, resultA, resultB));
    findings.push(checkC2Provenance(adapter, resultA));
    findings.push(checkC3EvidenceIntegrity(adapter, resultA, fixture));
    findings.push(checkC4EvidenceState(adapter, resultA));
    findings.push(checkC5Confidence(adapter, resultA));

    const reportDraft = {
      collectorId: adapter.collectorId,
      mode: adapter.mode,
      findings: [] as CheckFinding[],
      observationCount: resultA.observations.length,
      failureCount: resultA.failures.length,
      passed: false,
    };
    findings.push(
      checkC6SecretSafety(adapter, resultA, {
        serializedReport: JSON.stringify(reportDraft),
      }),
    );

    const oversized = await invokeOversized(adapter, fixture);
    findings.push(checkC7ResourceSafety(adapter, oversized));

    findings.push(checkC8Idempotency(adapter, resultA, resultB));

    const emptyResult = await invokeEmptyOrNoTargets(adapter, fixture);
    const expectCode =
      adapter.collectorId === "tls-endpoint" ? "NO_TARGETS" : undefined;
    findings.push(
      checkC9FailurePartial(adapter, emptyResult, {
        expectPartialCode: expectCode,
      }),
    );

    report = {
      collectorId: adapter.collectorId,
      mode: adapter.mode,
      findings,
      observationCount: resultA.observations.length,
      failureCount: resultA.failures.length,
      passed: findings.every((f) => f.ok),
    };
  } finally {
    try {
      cleanupTempRoot(tmpRoot);
    } catch (err) {
      cleanupError =
        err instanceof Error ? err.message : `temp cleanup failed: ${String(err)}`;
    }
  }

  if (!report) {
    throw new Error(
      `conformance run aborted for ${adapter.collectorId}${
        cleanupError ? `; cleanup also failed: ${cleanupError}` : ""
      }`,
    );
  }
  if (cleanupError) {
    // Cleanup failures are visible on the report and fail the run (R5).
    report.cleanupError = cleanupError;
    report.passed = false;
  }
  return report;
}

export async function runAllCollectorConformance(): Promise<ConformanceRunReport[]> {
  const reports: ConformanceRunReport[] = [];
  for (const adapter of CONFORMANCE_ADAPTERS) {
    reports.push(await runCollectorConformance(adapter));
  }
  return reports;
}

export function requireAdapter(collectorId: string): CollectorConformanceAdapter {
  const a = adapterFor(collectorId);
  if (!a) throw new Error(`missing conformance adapter for ${collectorId}`);
  return a;
}
