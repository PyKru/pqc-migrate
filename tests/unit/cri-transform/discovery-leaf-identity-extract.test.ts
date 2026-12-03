import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_DISCOVERY_LEAF_EXTRACT_IDENTITY,
  CRI_TRANSFORM_DISCOVERY_LEAF_IDENTITY_SLICE,
  computeAssetId,
  computeCertificateAssetId,
  fingerprintBytes,
  deduplicateAssets,
} from "../../../capabilities/discovery";
import {
  computeAssetId as fromDiscovery,
  computeCertificateAssetId as certFromDiscovery,
  fingerprintBytes as fpFromDiscovery,
  deduplicateAssets as dedupeFromDiscovery,
} from "../../../discovery/identity";
import {
  computeAssetId as fromLeaf,
  computeCertificateAssetId as certFromLeaf,
  fingerprintBytes as fpFromLeaf,
  deduplicateAssets as dedupeFromLeaf,
} from "../../../capabilities/discovery/identity";
import {
  CRI_TRANSFORM_DISCOVERY_LEAF_IDENTITY_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_DISCOVERY_LEAF_IDENTITY_SLICE, () => {
  it("records a reversible discovery identity leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_DISCOVERY_LEAF_IDENTITY_SLICE).toBe(fromScanner);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_IDENTITY.moduleId).toBe("identity");
    expect(CRI_DISCOVERY_LEAF_EXTRACT_IDENTITY.fromPath).toBe(
      "discovery/identity.ts",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_IDENTITY.toPath).toBe(
      "capabilities/discovery/identity.ts",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_IDENTITY.status).toBe("LEAF_EXTRACT");
    expect(CRI_DISCOVERY_LEAF_EXTRACT_IDENTITY.movesPerformed).toBe(true);
    expect(
      CRI_DISCOVERY_LEAF_EXTRACT_IDENTITY.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_IDENTITY.massMove).toBe(false);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_IDENTITY.reversible).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_IDENTITY.mergesDualInventory).toBe(false);
  });

  it("hosts SoT under capabilities/discovery and keeps discovery path as thin re-export", () => {
    const leaf = path.join(process.cwd(), "capabilities/discovery/identity.ts");
    const oldPath = path.join(process.cwd(), "discovery/identity.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function computeAssetId/);
    expect(leafSrc).toMatch(/export function deduplicateAssets/);
    expect(leafSrc).toMatch(/fingerprint ≠ TLS service identity|never fingerprint alone/i);
    expect(oldSrc).not.toMatch(/export function computeAssetId/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/discovery\/identity["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and E2E-EXP-02 honesty", () => {
    expect(computeAssetId).toBe(fromDiscovery);
    expect(computeAssetId).toBe(fromLeaf);
    expect(computeCertificateAssetId).toBe(certFromDiscovery);
    expect(computeCertificateAssetId).toBe(certFromLeaf);
    expect(fingerprintBytes).toBe(fpFromDiscovery);
    expect(fingerprintBytes).toBe(fpFromLeaf);
    expect(deduplicateAssets).toBe(dedupeFromDiscovery);
    expect(deduplicateAssets).toBe(dedupeFromLeaf);

    const certId = computeAssetId({
      assetType: "certificate",
      fingerprintSha256: "abc",
      environment: "prod",
    });
    const tlsId = computeAssetId({
      assetType: "tls-endpoint",
      fingerprintSha256: "abc",
      endpoint: "example.com:443",
      environment: "prod",
    });
    expect(certId).not.toBe(tlsId);
    expect(computeCertificateAssetId("abc", "prod")).toBe(certId);
    expect(fingerprintBytes("hello")).toHaveLength(64);

    const assets = deduplicateAssets(
      [
        {
          observationId: "o1",
          asset: {
            assetType: "certificate",
            fingerprintSha256: "fp1",
            roles: ["tls"],
            discoverySources: ["certificates"],
            evidence: [],
            observationKind: "DIRECTLY_OBSERVED",
            quantumClassification: "QUANTUM_VULNERABLE",
            migrationPriority: 70,
            classificationReasons: ["rsa"],
            relatedAssetIds: [],
          },
        },
        {
          observationId: "o2",
          asset: {
            assetType: "certificate",
            fingerprintSha256: "fp1",
            subject: "CN=A",
            roles: ["tls"],
            discoverySources: ["certificates"],
            evidence: [],
            observationKind: "DIRECTLY_OBSERVED",
            quantumClassification: "QUANTUM_VULNERABLE",
            migrationPriority: 80,
            classificationReasons: ["rsa"],
            relatedAssetIds: [],
          },
        },
      ] as never,
      "2026-01-01T00:00:00.000Z",
    );
    expect(assets).toHaveLength(1);
    expect(assets[0]!.observationIds).toEqual(["o1", "o2"]);
    expect(assets[0]!.migrationPriority).toBe(80);
  });

  it("records discovery→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B37 tip was 461; later discovery leaf extracts may add more edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(461);
    const discCap = result.edgeCounts.find(
      (e) => e.from === "discovery" && e.to === "capabilities",
    );
    expect(discCap?.count).toBeGreaterThanOrEqual(6);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
