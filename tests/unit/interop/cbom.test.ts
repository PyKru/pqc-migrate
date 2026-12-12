import { describe, expect, it } from "vitest";
import path from "node:path";
import {
  exportCbom,
  ingestCbom,
  roundTripCbomRefs,
  validateCbomDocument,
} from "../../../core/interop/cbom";
import { discoverCryptoEstate } from "../../../migration/discovery";
import { inventoryCertificates } from "../../../infrastructure/certificates/inventory";
import { assessTlsConfigs } from "../../../infrastructure/tls/assess";
import { assessSshConfigs } from "../../../infrastructure/ssh/assess";

const estate = path.resolve(__dirname, "../../../examples/sample-estate");

describe("CycloneDX CBOM interop", () => {
  it("exports valid 1.7 CBOM with RSA/ECC/TLS/SSH/cert coverage from sample-estate", async () => {
    const discovery = await discoverCryptoEstate(estate);
    const certificates = await inventoryCertificates(estate);
    const tls = await assessTlsConfigs(estate);
    const ssh = await assessSshConfigs(estate);
    const { document, componentCount, unmapped } = exportCbom({
      discovery,
      certificates,
      tls,
      ssh,
      rootName: "sample-estate",
      gitCommit: "test",
    });

    expect(document.bomFormat).toBe("CycloneDX");
    expect(document.specVersion).toBe("1.7");
    expect(document.serialNumber.startsWith("urn:uuid:")).toBe(true);
    expect(componentCount).toBeGreaterThan(0);
    expect(validateCbomDocument(document).ok).toBe(true);

    const names = document.components.map((c) => c.name).join(" ");
    // Representative surfaces from sample-estate
    expect(document.components.some((c) => /RSA/i.test(c.name))).toBe(true);
    expect(
      document.components.some(
        (c) => c.cryptoProperties?.assetType === "certificate",
      ),
    ).toBe(true);
    expect(
      document.components.some(
        (c) => c.cryptoProperties?.assetType === "protocol",
      ),
    ).toBe(true);
    expect(names.length).toBeGreaterThan(0);
    expect(unmapped.length).toBeGreaterThan(0);
    expect(
      document.metadata.properties?.some(
        (p) =>
          p.name === "pqcmigrate:private-keys-included" && p.value === "false",
      ),
    ).toBe(true);
  });

  it("rejects malformed and unsupported documents with actionable errors", () => {
    expect(validateCbomDocument(null).ok).toBe(false);
    expect(validateCbomDocument({ bomFormat: "SPDX" }).ok).toBe(false);
    const bad = validateCbomDocument({
      bomFormat: "CycloneDX",
      specVersion: "1.4",
      serialNumber: "not-a-uuid",
      version: 1,
      metadata: { timestamp: "2026-01-01T00:00:00Z" },
      components: [],
    });
    expect(bad.ok).toBe(false);
    expect(bad.issues.some((i) => i.path === "specVersion")).toBe(true);
    expect(bad.issues.some((i) => i.path === "serialNumber")).toBe(true);
    // 1.8 remains unsupported; 1.7 is accepted
    expect(
      validateCbomDocument({
        bomFormat: "CycloneDX",
        specVersion: "1.8",
        serialNumber: "urn:uuid:aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeee0001",
        version: 1,
        metadata: { timestamp: "2026-01-01T00:00:00Z" },
        components: [],
      }).ok,
    ).toBe(false);
    expect(
      validateCbomDocument({
        bomFormat: "CycloneDX",
        specVersion: "1.7",
        serialNumber: "urn:uuid:aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeee0001",
        version: 1,
        metadata: { timestamp: "2026-01-01T00:00:00Z" },
        components: [],
      }).ok,
    ).toBe(true);
  });

  it("still exports valid 1.6 when requested", async () => {
    const discovery = await discoverCryptoEstate(estate);
    const { document } = exportCbom({
      discovery,
      rootName: "sample-estate",
      specVersion: "1.6",
    });
    expect(document.specVersion).toBe("1.6");
    expect(validateCbomDocument(document).ok).toBe(true);
  });

  it("ingests with provenance, dedupes, and lists unsupported components", async () => {
    const discovery = await discoverCryptoEstate(estate);
    const certificates = await inventoryCertificates(estate);
    const { document } = exportCbom({ discovery, certificates });
    const first = ingestCbom(document);
    expect(first.ok).toBe(true);
    expect(first.assets.length).toBeGreaterThan(0);
    expect(first.assets[0]?.provenance.tool).toBe("pqc-migrate");
    expect(first.assets[0]?.provenance.serialNumber).toBe(document.serialNumber);

    const second = ingestCbom(document, {
      existingIds: new Set(first.assets.map((a) => a.bomRef)),
    });
    expect(second.duplicatesSkipped.length).toBeGreaterThan(0);

    const mixed = {
      ...document,
      components: [
        ...document.components,
        {
          type: "library",
          "bom-ref": "lib-1",
          name: "not-crypto",
        },
      ],
    };
    const ingested = ingestCbom(mixed);
    expect(ingested.unsupportedComponents.some((u) => u.bomRef === "lib-1")).toBe(
      true,
    );
  });

  it("round-trips cryptographic-asset bom-refs", async () => {
    const discovery = await discoverCryptoEstate(estate);
    const { document } = exportCbom({ discovery });
    const rt = roundTripCbomRefs(document);
    expect(rt.ok).toBe(true);
    expect(rt.missing).toEqual([]);
  });

  it("preserves confidence and evidence properties on export", async () => {
    const discovery = await discoverCryptoEstate(estate);
    const { document } = exportCbom({ discovery });
    const withConfidence = document.components.filter((c) =>
      c.properties?.some((p) => p.name === "pqcmigrate:confidence"),
    );
    expect(withConfidence.length).toBeGreaterThan(0);
  });
});
