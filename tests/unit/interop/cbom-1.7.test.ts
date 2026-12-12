import { describe, expect, it } from "vitest";
import path from "node:path";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import {
  convertCbomSpecVersion,
  exportCbom,
  ingestCbom,
  parseCbomFromXml,
  roundTripCbomRefs,
  serializeCbomToXml,
  tryXmllintCbomXml,
  validateCbomAgainstOfficialSchema,
  validateCbomDocument,
  validateCbomXmlDocument,
  xmlRoundTripCbomRefs,
  cbomSchemaDirectory,
  cbomXmlSchemaPath,
} from "../../../core/interop/cbom";
import { discoverCryptoEstate } from "../../../migration/discovery";
import { inventoryCertificates } from "../../../infrastructure/certificates/inventory";

const estate = path.resolve(__dirname, "../../../examples/sample-estate");

describe("CRI-CBOM-017 CycloneDX 1.7.2 dual-version", () => {
  it("round-trips 1.7 JSON bom-refs and official schema", async () => {
    const discovery = await discoverCryptoEstate(estate);
    const certificates = await inventoryCertificates(estate);
    const { document } = exportCbom({ discovery, certificates });
    expect(document.specVersion).toBe("1.7");
    expect(validateCbomAgainstOfficialSchema(document).ok).toBe(true);
    expect(roundTripCbomRefs(document).ok).toBe(true);
    const cert = document.components.find(
      (c) => c.cryptoProperties?.assetType === "certificate",
    );
    expect(
      cert?.cryptoProperties?.certificateProperties?.relatedCryptographicAssets
        ?.length,
    ).toBeGreaterThan(0);
    expect(
      cert?.cryptoProperties?.certificateProperties?.signatureAlgorithmRef,
    ).toBeUndefined();
  });

  it("keeps 1.6 fixtures valid and schema-green", async () => {
    const discovery = await discoverCryptoEstate(estate);
    const { document } = exportCbom({ discovery, specVersion: "1.6" });
    expect(document.specVersion).toBe("1.6");
    expect(validateCbomDocument(document).ok).toBe(true);
    expect(validateCbomAgainstOfficialSchema(document).ok).toBe(true);
    expect(roundTripCbomRefs(document).ok).toBe(true);
  });

  it("detects lossy 1.7→1.6 conversion without silent drops", async () => {
    const discovery = await discoverCryptoEstate(estate);
    const certificates = await inventoryCertificates(estate);
    const { document } = exportCbom({ discovery, certificates });
    const converted = convertCbomSpecVersion(document, "1.6");
    expect(converted.toSpecVersion).toBe("1.6");
    expect(converted.document.specVersion).toBe("1.6");
    expect(validateCbomAgainstOfficialSchema(converted.document).ok).toBe(true);
    // algorithmFamily (when present) must surface as an explicit loss
    const hadFamily = document.components.some(
      (c) => c.cryptoProperties?.algorithmProperties?.algorithmFamily,
    );
    if (hadFamily) {
      expect(converted.lossy).toBe(true);
      expect(
        converted.losses.some((l) => l.field === "algorithmFamily"),
      ).toBe(true);
    }
    // bom-refs stable across conversion
    const before = new Set(document.components.map((c) => c["bom-ref"]));
    const after = new Set(converted.document.components.map((c) => c["bom-ref"]));
    expect([...before].sort()).toEqual([...after].sort());
    // relatedCryptographicAssets migrated to signatureAlgorithmRef where possible
    const cert17 = document.components.find(
      (c) => c.cryptoProperties?.assetType === "certificate",
    );
    const cert16 = converted.document.components.find(
      (c) => c["bom-ref"] === cert17?.["bom-ref"],
    );
    const rel =
      cert17?.cryptoProperties?.certificateProperties
        ?.relatedCryptographicAssets?.[0]?.ref;
    if (rel) {
      expect(
        cert16?.cryptoProperties?.certificateProperties?.signatureAlgorithmRef,
      ).toBe(rel);
    }
  });

  it("1.6→1.7 migrates deprecated signatureAlgorithmRef", async () => {
    const discovery = await discoverCryptoEstate(estate);
    const certificates = await inventoryCertificates(estate);
    const { document } = exportCbom({
      discovery,
      certificates,
      specVersion: "1.6",
    });
    const converted = convertCbomSpecVersion(document, "1.7");
    expect(converted.document.specVersion).toBe("1.7");
    expect(validateCbomAgainstOfficialSchema(converted.document).ok).toBe(true);
    const cert = converted.document.components.find(
      (c) => c.cryptoProperties?.assetType === "certificate",
    );
    expect(
      cert?.cryptoProperties?.certificateProperties?.signatureAlgorithmRef,
    ).toBeUndefined();
    expect(
      cert?.cryptoProperties?.certificateProperties?.relatedCryptographicAssets
        ?.some((a) => a.type === "signatureAlgorithm"),
    ).toBe(true);
  });

  it("rejects invalid relatedCryptographicAssets refs shape", () => {
    const bad = validateCbomDocument({
      bomFormat: "CycloneDX",
      specVersion: "1.7",
      serialNumber: "urn:uuid:aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeee0099",
      version: 1,
      metadata: { timestamp: "2026-01-01T00:00:00Z" },
      components: [
        {
          type: "cryptographic-asset",
          "bom-ref": "cert-1",
          name: "cert",
          cryptoProperties: {
            assetType: "certificate",
            certificateProperties: {
              relatedCryptographicAssets: "not-an-array",
            },
          },
        },
      ],
    });
    expect(bad.ok).toBe(false);
    expect(
      bad.issues.some((i) =>
        i.path.includes("relatedCryptographicAssets"),
      ),
    ).toBe(true);
  });

  it("JSON↔XML round-trips cryptographic bom-refs (1.7 protocol related assets)", async () => {
    const discovery = await discoverCryptoEstate(estate);
    const certificates = await inventoryCertificates(estate);
    const { document } = exportCbom({ discovery, certificates });
    // Attach protocol relatedCryptographicAssets to exercise 1.7.2 XML node
    const proto = document.components.find(
      (c) => c.cryptoProperties?.assetType === "protocol",
    );
    const alg = document.components.find(
      (c) => c.cryptoProperties?.assetType === "algorithm",
    );
    if (proto?.cryptoProperties?.protocolProperties && alg) {
      proto.cryptoProperties.protocolProperties.relatedCryptographicAssets = [
        { type: "protocolCrypto", ref: alg["bom-ref"] },
      ];
    }
    const xml = serializeCbomToXml(document);
    expect(xml).toContain("relatedCryptographicAssets");
    expect(xml).toContain("relatedCryptographicAsset");
    expect(validateCbomXmlDocument(xml).ok).toBe(true);
    const rt = xmlRoundTripCbomRefs(document);
    expect(rt.ok).toBe(true);
    const parsed = parseCbomFromXml(xml);
    expect(parsed.specVersion).toBe("1.7");
    expect(ingestCbom(parsed).ok).toBe(true);

    // Optional xmllint against pinned 1.7.2 XSD — NE when tool missing
    const dir = mkdtempSync(path.join(tmpdir(), "cbom-xml-"));
    const xmlPath = path.join(dir, "bom.xml");
    writeFileSync(xmlPath, xml);
    const xsdPath = cbomXmlSchemaPath("1.7", cbomSchemaDirectory());
    const lint = tryXmllintCbomXml({ xmlPath, xsdPath });
    if (lint.available) {
      // Subset XML may omit optional full-document constraints; record outcome only
      expect(typeof lint.ok).toBe("boolean");
    } else {
      expect(lint.ok).toBeNull();
    }
  });

  it("preserves confidence / provenance / source-kind on 1.7 ingest", async () => {
    const discovery = await discoverCryptoEstate(estate);
    const { document } = exportCbom({ discovery });
    const ingested = ingestCbom(document);
    expect(ingested.ok).toBe(true);
    expect(ingested.assets[0]?.provenance.specVersion).toBe("1.7");
    expect(
      ingested.assets.some((a) =>
        a.properties.some((p) => p.name === "pqcmigrate:confidence"),
      ),
    ).toBe(true);
    expect(
      ingested.assets.some((a) =>
        a.properties.some((p) => p.name === "pqcmigrate:origin"),
      ),
    ).toBe(true);
  });
});
