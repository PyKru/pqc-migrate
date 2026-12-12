/**
 * CRI-COLLECT-05 — multi-observation CBOM aggregation + CL-06 adversarial suite.
 */
import { describe, expect, it } from "vitest";
import path from "node:path";
import {
  CBOM_CONFIDENCE_POLICY,
  discoveryInventoryToCbom,
  DISCOVERY_PACKAGE_VERSION,
  DISCOVERY_SCHEMA_VERSION,
  orderEvidenceRows,
  runDiscovery,
} from "../../../discovery";
import type {
  CryptographicAsset,
  DiscoveryEvidence,
  DiscoveryRunResult,
} from "../../../capabilities/discovery/types";
import { createLocalHarnessProvenance } from "../../../shared/domain/evidence";
import {
  validateCbomAgainstOfficialSchema,
  validateCbomDocument,
} from "../../../core/interop/cbom";

const LAB = path.resolve(__dirname, "../../../examples/discovery-lab");

function digest(n: number): string {
  return n.toString(16).padStart(2, "0").repeat(32);
}

function makeEvidence(
  partial: Partial<DiscoveryEvidence> &
    Pick<DiscoveryEvidence, "collectorId" | "sourceReference">,
): DiscoveryEvidence {
  const base: DiscoveryEvidence = {
    collectorId: partial.collectorId,
    collectorVersion: partial.collectorVersion ?? "0.1.0",
    runId: partial.runId ?? "run-agg",
    observedAt: partial.observedAt ?? "2026-01-01T00:00:00.000Z",
    scopeId: partial.scopeId ?? "scope-agg",
    method: partial.method ?? "filesystem",
    observationKind: partial.observationKind ?? "DIRECTLY_OBSERVED",
    sourceReference: partial.sourceReference,
    contentFingerprint: partial.contentFingerprint,
    collectionSourceKind: partial.collectionSourceKind,
    confidence: partial.confidence ?? 0.4,
    confidenceBand: partial.confidenceBand,
    notes: partial.notes,
  };
  // Explicit sharedProvenance key: object → use it; undefined → unbridged.
  // Omitted key → auto-create harness provenance (bridged fixture default).
  if ("sharedProvenance" in partial) {
    if (partial.sharedProvenance) {
      return { ...base, sharedProvenance: partial.sharedProvenance };
    }
    return base;
  }
  const id = partial.contentFingerprint ?? digest(1);
  return {
    ...base,
    sharedProvenance: createLocalHarnessProvenance({
      id: `prov:${partial.collectorId}:${id.slice(0, 8)}`,
      evidenceId: `ev:${partial.collectorId}:${id.slice(0, 8)}`,
      digestHex: id.length === 64 ? id : digest(7),
      producedBy: "cri-collect-05-fixture",
      method: "unit",
      trustClass: "locally_reproducible",
    }),
  };
}

function multiObservationAsset(evidence: DiscoveryEvidence[]): CryptographicAsset {
  const observationIds = evidence.map(
    (_, i) => `obs-${String(i).padStart(2, "0")}`,
  );
  return {
    assetId: "asset-multi-obs-001",
    assetType: "certificate",
    algorithm: "RSA-2048",
    signatureAlgorithm: "sha256WithRSAEncryption",
    roles: ["certificate-authentication"],
    subject: "CN=multi-obs",
    issuer: "CN=lab",
    fingerprintSha256: "aa".repeat(32),
    discoverySources: [...new Set(evidence.map((e) => e.collectorId))],
    firstObservedAt: "2026-01-01T00:00:00.000Z",
    lastObservedAt: "2026-01-01T00:00:10.000Z",
    evidence,
    observationIds,
    observationKind: "DIRECTLY_OBSERVED",
    quantumClassification: "QUANTUM_VULNERABLE",
    migrationPriority: 80,
    classificationReasons: ["fixture"],
    relatedAssetIds: [],
  };
}

function inventoryWithAssets(assets: CryptographicAsset[]): DiscoveryRunResult {
  return {
    kind: "pqc-migrate-discovery-inventory",
    schemaVersion: DISCOVERY_SCHEMA_VERSION,
    packageVersion: DISCOVERY_PACKAGE_VERSION,
    runId: "run-collect-05",
    startedAt: "2026-01-01T00:00:00.000Z",
    finishedAt: "2026-01-01T00:00:01.000Z",
    scope: {
      scopeId: "scope-collect-05",
      filesystemRoots: [LAB],
      passiveTelemetryRoots: [],
      tlsEndpoints: [],
      maxFileBytes: 1_000_000,
      maxFiles: 100,
      maxDepth: 8,
      concurrency: 1,
      timeoutMs: 5_000,
      followSymlinks: false,
      includeCollectors: ["certificates", "ssh", "kubernetes-tls", "tls-config"],
      maxPassiveRecords: 0,
    },
    assets,
    failures: [],
    summary: {
      totalAssets: assets.length,
      byType: { certificate: assets.length },
      quantumVulnerable: assets.length,
      quantumResistant: 0,
      inferredOnly: 0,
      collectorFailures: 0,
    },
    limitations: ["synthetic fixture"],
  };
}

/** ≥10 observations across collectors — original CL-06 first-row defect fixture. */
function buildCl06AdversarialFixture(): DiscoveryRunResult {
  const rows: DiscoveryEvidence[] = [];
  const collectors = [
    "certificates",
    "ssh",
    "kubernetes-tls",
    "tls-config",
    "source-code",
  ] as const;
  for (let i = 0; i < 12; i++) {
    const collectorId = collectors[i % collectors.length]!;
    const fp = digest(10 + i);
    // Mix bridged + one unbridged so unbridged is not silently dropped.
    if (i === 3) {
      rows.push(
        makeEvidence({
          collectorId,
          sourceReference: `/fixture/${collectorId}/${i}`,
          observedAt: `2026-01-01T00:00:${String(i).padStart(2, "0")}.000Z`,
          contentFingerprint: fp,
          collectionSourceKind:
            collectorId === "certificates"
              ? "filesystem_x509"
              : collectorId === "ssh"
                ? "filesystem_ssh"
                : collectorId === "kubernetes-tls"
                  ? "filesystem_k8s_tls"
                  : collectorId === "tls-config"
                    ? "filesystem_tls_config"
                    : "filesystem_source",
          confidence: 0.1 + i * 0.05,
          confidenceBand: "low",
          sharedProvenance: undefined,
        }),
      );
      continue;
    }
    rows.push(
      makeEvidence({
        collectorId,
        sourceReference: `/fixture/${collectorId}/${i}`,
        observedAt: `2026-01-01T00:00:${String(i).padStart(2, "0")}.000Z`,
        contentFingerprint: fp,
        collectionSourceKind:
          collectorId === "certificates"
            ? "filesystem_x509"
            : collectorId === "ssh"
              ? "filesystem_ssh"
              : collectorId === "kubernetes-tls"
                ? "filesystem_k8s_tls"
                : collectorId === "tls-config"
                  ? "filesystem_tls_config"
                  : "filesystem_source",
        confidence: 0.1 + i * 0.05,
        confidenceBand: i % 2 === 0 ? "medium" : "low",
      }),
    );
  }
  // Shuffle insertion order to prove sort is deterministic (not input order).
  const shuffled = [
    rows[5]!,
    rows[0]!,
    rows[11]!,
    rows[3]!,
    rows[7]!,
    rows[1]!,
    rows[9]!,
    rows[2]!,
    rows[8]!,
    rows[4]!,
    rows[10]!,
    rows[6]!,
  ];
  return inventoryWithAssets([multiObservationAsset(shuffled)]);
}

describe("CRI-COLLECT-05 CBOM multi-observation aggregation", () => {
  it("CL-06: retains ≥10 evidence slots across collectors (no first-row stop)", () => {
    const inv = buildCl06AdversarialFixture();
    expect(inv.assets[0]!.evidence.length).toBeGreaterThanOrEqual(10);
    const collectors = new Set(
      inv.assets[0]!.evidence.map((e) => e.collectorId),
    );
    expect(collectors.size).toBeGreaterThanOrEqual(2);

    const cbom = discoveryInventoryToCbom(inv);
    const asset = cbom.components.find((c) =>
      c["bom-ref"].startsWith("pqcmigrate:discovery:"),
    );
    expect(asset).toBeDefined();
    const props = Object.fromEntries(
      (asset!.properties ?? []).map((p) => [p.name, p.value]),
    );

    expect(Number(props["pqcmigrate:evidenceCount"])).toBe(12);
    expect(Number(props["pqcmigrate:bridgedEvidenceCount"])).toBe(11);
    expect(props["pqcmigrate:confidencePolicy"]).toBe(CBOM_CONFIDENCE_POLICY);

    // Every index 0..11 present with collectorId — first-row break would stop at 1.
    for (let i = 0; i < 12; i++) {
      expect(props[`pqcmigrate:evidence.${i}.collectorId`]).toBeTruthy();
      expect(props[`pqcmigrate:evidence.${i}.bridged`]).toMatch(/^(true|false)$/);
      expect(props[`pqcmigrate:evidence.${i}.confidence`]).toBeTruthy();
    }

    // Unbridged row retained, not elevated to trusted.
    const unbridgedIdx = [...Array(12).keys()].find(
      (i) => props[`pqcmigrate:evidence.${i}.bridged`] === "false",
    );
    expect(unbridgedIdx).toBeDefined();
    expect(
      props[`pqcmigrate:evidence.${unbridgedIdx!}.sharedProvenanceId`],
    ).toBeUndefined();
    expect(
      props[`pqcmigrate:evidence.${unbridgedIdx!}.sharedEvidenceTrustClass`],
    ).toBeUndefined();

    // Legacy first-row-only aliases must not reappear.
    expect(props["pqcmigrate:sharedProvenanceId"]).toBeUndefined();
    expect(props["pqcmigrate:confidence"]).toBeUndefined();

    // No confidence elevation: max raw confidence must not become a single asset prop.
    const confidences = [...Array(12).keys()].map((i) =>
      Number(props[`pqcmigrate:evidence.${i}.confidence`]),
    );
    expect(Math.max(...confidences)).toBeGreaterThan(Math.min(...confidences));
    expect(props["pqcmigrate:confidencePolicy"]).toBe("per-evidence-only");
  });

  it("is deterministic / idempotent on identical inventory", () => {
    const inv = buildCl06AdversarialFixture();
    const a = discoveryInventoryToCbom(inv);
    const b = discoveryInventoryToCbom(inv);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));

    const ordered = orderEvidenceRows(inv.assets[0]!);
    const keys = ordered.map((o) => o.evidence.collectorId);
    // Sorted by collectorId first — certificates before kubernetes-tls before source-code before ssh before tls-config
    expect(keys).toEqual([...keys].sort((x, y) => (x < y ? -1 : x > y ? 1 : 0)));
  });

  it("CBOM-EX-002: relatedAssetIds emit property + evidence-backed dependsOn", () => {
    const relatedId = "related-cert-001";
    const asset = multiObservationAsset([
      makeEvidence({
        collectorId: "certificates",
        sourceReference: "file:///lab/a.pem",
      }),
    ]);
    asset.relatedAssetIds = [relatedId];
    const related: CryptographicAsset = {
      ...multiObservationAsset([
        makeEvidence({
          collectorId: "certificates",
          sourceReference: "file:///lab/b.pem",
          observedAt: "2026-01-01T00:00:05.000Z",
        }),
      ]),
      assetId: relatedId,
      fingerprintSha256: "bb".repeat(32),
      relatedAssetIds: [],
    };
    const inv = inventoryWithAssets([asset, related]);
    const cbom = discoveryInventoryToCbom(inv);
    const bom = `pqcmigrate:discovery:${asset.assetId}`;
    const relatedBom = `pqcmigrate:discovery:${relatedId}`;
    const comp = cbom.components.find((c) => c["bom-ref"] === bom);
    expect(
      comp?.properties?.find((p) => p.name === "pqcmigrate:relatedAssetIds")
        ?.value,
    ).toBe(relatedId);
    const dep = cbom.dependencies?.find((d) => d.ref === bom);
    expect(dep?.dependsOn).toContain(relatedBom);
  });

  it("does not invent runtime relationships from static config assets", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["tls-config", "certificates"],
    });
    const cbom = discoveryInventoryToCbom(inv);
    const tlsConfigComponents = cbom.components.filter((c) =>
      c.properties?.some(
        (p) =>
          p.name.startsWith("pqcmigrate:evidence.") &&
          p.name.endsWith(".collectorId") &&
          p.value === "tls-config",
      ),
    );
    for (const c of tlsConfigComponents) {
      const dep = cbom.dependencies?.find((d) => d.ref === c["bom-ref"]);
      // tls-config must not gain dependsOn onto certificates via path-string inference
      if (dep?.dependsOn?.length) {
        for (const target of dep.dependsOn) {
          const targetComp = cbom.components.find((x) => x["bom-ref"] === target);
          const targetIsCertCollector = targetComp?.properties?.some(
            (p) =>
              p.name.endsWith(".collectorId") && p.value === "certificates",
          );
          // Only allowed if relatedAssetIds evidence existed — lab fixtures do not.
          expect(targetIsCertCollector).not.toBe(true);
        }
      }
    }
  });

  it("schema-validates adversarial multi-observation CBOM (CycloneDX 1.7)", () => {
    const cbom = discoveryInventoryToCbom(buildCl06AdversarialFixture());
    expect(validateCbomDocument(cbom).ok).toBe(true);
    const official = validateCbomAgainstOfficialSchema(cbom);
    expect(official.ok).toBe(true);
  });

  it("multi-collector discovery-lab end-to-end preserves all bridged digests", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: [
        "certificates",
        "ssh",
        "kubernetes-tls",
        "tls-config",
      ],
    });
    const cbom = discoveryInventoryToCbom(inv);
    expect(validateCbomAgainstOfficialSchema(cbom).ok).toBe(true);

    let totalEvidenceSlots = 0;
    let bridgedSlots = 0;
    const digests = new Set<string>();

    for (const asset of inv.assets) {
      const comp = cbom.components.find(
        (c) => c["bom-ref"] === `pqcmigrate:discovery:${asset.assetId}`,
      );
      expect(comp).toBeDefined();
      const props = Object.fromEntries(
        (comp!.properties ?? []).map((p) => [p.name, p.value]),
      );
      const count = Number(props["pqcmigrate:evidenceCount"] ?? 0);
      expect(count).toBe(asset.evidence.length);
      totalEvidenceSlots += count;
      for (let i = 0; i < count; i++) {
        if (props[`pqcmigrate:evidence.${i}.bridged`] === "true") {
          bridgedSlots += 1;
          const d = props[`pqcmigrate:evidence.${i}.sharedEvidenceDigestSha256`];
          expect(d).toMatch(/^[0-9a-f]{64}$/);
          digests.add(d!);
        }
      }
      // Re-export retains refs
      const again = discoveryInventoryToCbom(inv);
      const againComp = again.components.find(
        (c) => c["bom-ref"] === comp!["bom-ref"],
      );
      expect(againComp?.properties).toEqual(comp!.properties);
    }

    expect(totalEvidenceSlots).toBeGreaterThanOrEqual(1);
    // Option A collectors should contribute bridged digests in the lab.
    expect(bridgedSlots).toBeGreaterThanOrEqual(1);
    expect(digests.size).toBe(bridgedSlots);

    // Metadata: aggregation marker present; no MAC secrets.
    expect(
      cbom.metadata.properties?.some(
        (p) =>
          p.name === "pqcmigrate:cbomAggregation" &&
          p.value === "CRI-COLLECT-05",
      ),
    ).toBe(true);
    for (const c of cbom.components) {
      for (const p of c.properties ?? []) {
        expect(p.name.toLowerCase()).not.toMatch(/hmac|mac$/);
        expect(p.value.toLowerCase()).not.toContain("hmac");
      }
    }
  });

  it("refuses confidence metadata collapse across conflicting bands", () => {
    const inv = inventoryWithAssets([
      multiObservationAsset([
        makeEvidence({
          collectorId: "certificates",
          sourceReference: "/a",
          confidence: 0.2,
          confidenceBand: "low",
          contentFingerprint: digest(21),
        }),
        makeEvidence({
          collectorId: "ssh",
          sourceReference: "/b",
          confidence: 0.9,
          confidenceBand: "high",
          contentFingerprint: digest(22),
        }),
      ]),
    ]);
    const props = Object.fromEntries(
      (
        discoveryInventoryToCbom(inv).components.find((c) =>
          c["bom-ref"].startsWith("pqcmigrate:discovery:"),
        )!.properties ?? []
      ).map((p) => [p.name, p.value]),
    );
    const bands = [0, 1].map(
      (i) => props[`pqcmigrate:evidence.${i}.confidenceBand`],
    );
    expect(bands.sort()).toEqual(["high", "low"]);
    expect(props["pqcmigrate:confidenceBand"]).toBeUndefined();
  });
});
