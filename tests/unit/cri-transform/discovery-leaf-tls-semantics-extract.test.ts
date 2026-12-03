import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_DISCOVERY_LEAF_EXTRACT_TLS_SEMANTICS,
  CRI_TRANSFORM_DISCOVERY_LEAF_TLS_SEMANTICS_SLICE,
  deriveActiveTlsSemantics,
} from "../../../capabilities/discovery";
import { deriveActiveTlsSemantics as fromDiscovery } from "../../../discovery/tls-semantics";
import { deriveActiveTlsSemantics as fromLeaf } from "../../../capabilities/discovery/tls-semantics";
import {
  CRI_TRANSFORM_DISCOVERY_LEAF_TLS_SEMANTICS_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_DISCOVERY_LEAF_TLS_SEMANTICS_SLICE, () => {
  it("records a reversible discovery tls-semantics leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_DISCOVERY_LEAF_TLS_SEMANTICS_SLICE).toBe(fromScanner);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_TLS_SEMANTICS.moduleId).toBe(
      "tls-semantics",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_TLS_SEMANTICS.fromPath).toBe(
      "discovery/tls-semantics.ts",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_TLS_SEMANTICS.toPath).toBe(
      "capabilities/discovery/tls-semantics.ts",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_TLS_SEMANTICS.status).toBe("LEAF_EXTRACT");
    expect(CRI_DISCOVERY_LEAF_EXTRACT_TLS_SEMANTICS.movesPerformed).toBe(true);
    expect(
      CRI_DISCOVERY_LEAF_EXTRACT_TLS_SEMANTICS.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_TLS_SEMANTICS.massMove).toBe(false);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_TLS_SEMANTICS.reversible).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_TLS_SEMANTICS.mergesDualInventory).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/discovery and keeps discovery path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/discovery/tls-semantics.ts",
    );
    const oldPath = path.join(process.cwd(), "discovery/tls-semantics.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function deriveActiveTlsSemantics/);
    expect(leafSrc).toMatch(/ADV-DISC-004|negotiated key exchange/i);
    expect(oldSrc).not.toMatch(/export function deriveActiveTlsSemantics/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/discovery\/tls-semantics["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and SEM-02 field separation", () => {
    expect(deriveActiveTlsSemantics).toBe(fromDiscovery);
    expect(deriveActiveTlsSemantics).toBe(fromLeaf);

    const sem = deriveActiveTlsSemantics({
      protocol: "TLSv1.2",
      cipher: "ECDHE-RSA-AES128-GCM-SHA256",
      certificatePublicKeyAlgorithm: "RSA",
      ephemeralKeyType: "ECDH",
      ephemeralKeyName: "X25519",
    });
    expect(sem.negotiatedKeyExchange).toBe("ECDHE");
    expect(sem.selectedKeyExchangeGroup).toBe("X25519");
    expect(sem.certificatePublicKeyAlgorithm).toBe("RSA");
    expect(sem.algorithmMeaning).toBe("negotiated-key-exchange");
    expect(sem.negotiatedKeyExchange).not.toBe(
      sem.certificatePublicKeyAlgorithm,
    );

    const tls13 = deriveActiveTlsSemantics({
      protocol: "TLSv1.3",
      cipher: "TLS_AES_128_GCM_SHA256",
      certificatePublicKeyAlgorithm: "RSA",
    });
    expect(tls13.negotiatedKeyExchange).toBeUndefined();
    expect(tls13.algorithmMeaning).toBe("certificate-public-key");
  });

  it("records discovery→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B38 tip was 464; later discovery leaf extracts may add more edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(464);
    const discCap = result.edgeCounts.find(
      (e) => e.from === "discovery" && e.to === "capabilities",
    );
    expect(discCap?.count).toBeGreaterThanOrEqual(7);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
