import { describe, expect, it } from "vitest";
import path from "node:path";
import {
  exportCbom,
  mapCbomAlgorithmFamily,
  mapCbomCryptoFunctions,
  mapCbomEllipticCurve,
  mapCbomPrimitive,
  mapCbomProtocolType,
  readCbomSchemaPin,
  validateCbomAgainstOfficialSchema,
  validateCbomDocument,
  CBOM_OFFICIAL_SCHEMA_ID_1_6,
  CBOM_OFFICIAL_SCHEMA_ID_1_7,
  CBOM_SCHEMA_PIN_1_7,
} from "../../../core/interop/cbom";
import { discoveryInventoryToCbom } from "../../../discovery/cbom-bridge";
import { runDiscovery } from "../../../discovery";
import { discoverCryptoEstate } from "../../../migration/discovery";
import { inventoryCertificates } from "../../../infrastructure/certificates/inventory";
import { assessTlsConfigs } from "../../../infrastructure/tls/assess";
import { assessSshConfigs } from "../../../infrastructure/ssh/assess";

const estate = path.resolve(__dirname, "../../../examples/sample-estate");
const lab = path.resolve(__dirname, "../../../examples/discovery-lab");

describe("ADV-DISC-008 CycloneDX official schema validation", () => {
  it("pins CycloneDX 1.6 + 1.7.2 schema metadata", () => {
    const pin = readCbomSchemaPin();
    expect(pin.specVersion).toBe("1.7");
    expect(pin.schemaPin).toBe(CBOM_SCHEMA_PIN_1_7);
    expect(pin.supportedSpecVersions).toEqual(
      expect.arrayContaining(["1.6", "1.7"]),
    );
    expect(pin.files).toContain("bom-1.6.schema.json");
    expect(pin.files).toContain("bom-1.7.schema.json");
    expect(pin.files).toContain("cryptography-defs.schema.json");
    expect(pin.note.toLowerCase()).toContain("adv-disc-008");
  });

  it("maps local vocabulary onto schema enums", () => {
    expect(mapCbomPrimitive("sig")).toBe("signature");
    expect(mapCbomPrimitive("rsa")).toBe("pke");
    expect(mapCbomPrimitive("ml-kem")).toBe("kem");
    expect(mapCbomPrimitive("aes-kw")).toBe("key-wrap");
    expect(mapCbomProtocolType("TLS")).toBe("tls");
    expect(mapCbomProtocolType("QUIC")).toBe("quic");
    expect(mapCbomCryptoFunctions(["digital-signature", "key-encapsulation"])).toEqual(
      ["sign", "encapsulate"],
    );
    expect(mapCbomAlgorithmFamily("RSA-2048")).toBe("RSASSA-PKCS1");
    expect(mapCbomAlgorithmFamily("ML-KEM-768")).toBe("ML-KEM");
    expect(mapCbomEllipticCurve("P-256")).toBe("nist/P-256");
    expect(mapCbomEllipticCurve("Ed25519")).toBe("other/Ed25519");
  });

  it("validates sample-estate 1.7 export against official 1.7.2 schema", async () => {
    const discovery = await discoverCryptoEstate(estate);
    const certificates = await inventoryCertificates(estate);
    const tls = await assessTlsConfigs(estate);
    const ssh = await assessSshConfigs(estate);
    const { document } = exportCbom({
      discovery,
      certificates,
      tls,
      ssh,
      rootName: "sample-estate",
      gitCommit: "test",
    });
    expect(document.specVersion).toBe("1.7");
    expect(validateCbomDocument(document).ok).toBe(true);
    const official = validateCbomAgainstOfficialSchema(document);
    expect(official.authoritative).toBe(true);
    expect(official.schemaId).toBe(CBOM_OFFICIAL_SCHEMA_ID_1_7);
    expect(official.schemaPin).toBe(CBOM_SCHEMA_PIN_1_7);
    expect(official.ok).toBe(true);
  });

  it("validates sample-estate 1.6 export against official 1.6 schema", async () => {
    const discovery = await discoverCryptoEstate(estate);
    const certificates = await inventoryCertificates(estate);
    const { document } = exportCbom({
      discovery,
      certificates,
      rootName: "sample-estate",
      specVersion: "1.6",
    });
    expect(document.specVersion).toBe("1.6");
    const official = validateCbomAgainstOfficialSchema(document);
    expect(official.schemaId).toBe(CBOM_OFFICIAL_SCHEMA_ID_1_6);
    expect(official.ok).toBe(true);
  });

  it("validates discovery-lab CBOM against official schema", async () => {
    const inv = await runDiscovery({ filesystemRoots: [lab] });
    const document = discoveryInventoryToCbom(inv);
    const official = validateCbomAgainstOfficialSchema(document);
    expect(official.ok).toBe(true);
    // Certificate signature related refs target algorithm components
    for (const comp of document.components) {
      if (comp.cryptoProperties?.assetType !== "certificate") continue;
      const cp = comp.cryptoProperties.certificateProperties;
      const ref =
        cp?.relatedCryptographicAssets?.find(
          (a) => a.type === "signatureAlgorithm",
        )?.ref ?? cp?.signatureAlgorithmRef;
      if (!ref) continue;
      expect(document.components.some((c) => c["bom-ref"] === ref)).toBe(true);
    }
  });

  it("fails closed on malformed documents", () => {
    const bad = validateCbomAgainstOfficialSchema({
      bomFormat: "SPDX",
      specVersion: "1.6",
    });
    expect(bad.ok).toBe(false);
    expect(bad.structural.ok).toBe(false);
  });
});
