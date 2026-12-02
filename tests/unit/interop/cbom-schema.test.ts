import { describe, expect, it } from "vitest";
import path from "node:path";
import {
  exportCbom,
  mapCbomCryptoFunctions,
  mapCbomPrimitive,
  mapCbomProtocolType,
  readCbomSchemaPin,
  validateCbomAgainstOfficialSchema,
  validateCbomDocument,
  CBOM_OFFICIAL_SCHEMA_ID,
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
  it("pins CycloneDX 1.6 schema metadata", () => {
    const pin = readCbomSchemaPin();
    expect(pin.specVersion).toBe("1.6");
    expect(pin.files).toContain("bom-1.6.schema.json");
    expect(pin.note.toLowerCase()).toContain("adv-disc-008");
  });

  it("maps local vocabulary onto schema enums", () => {
    expect(mapCbomPrimitive("sig")).toBe("signature");
    expect(mapCbomPrimitive("rsa")).toBe("pke");
    expect(mapCbomPrimitive("ml-kem")).toBe("kem");
    expect(mapCbomProtocolType("TLS")).toBe("tls");
    expect(mapCbomCryptoFunctions(["digital-signature", "key-encapsulation"])).toEqual(
      ["sign", "encapsulate"],
    );
  });

  it("validates sample-estate export against official schema", async () => {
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
    expect(validateCbomDocument(document).ok).toBe(true);
    const official = validateCbomAgainstOfficialSchema(document);
    expect(official.authoritative).toBe(true);
    expect(official.schemaId).toBe(CBOM_OFFICIAL_SCHEMA_ID);
    expect(official.ok).toBe(true);
  });

  it("validates discovery-lab CBOM against official schema", async () => {
    const inv = await runDiscovery({ filesystemRoots: [lab] });
    const document = discoveryInventoryToCbom(inv);
    const official = validateCbomAgainstOfficialSchema(document);
    expect(official.ok).toBe(true);
    // Certificate signatureAlgorithmRef targets exist as algorithm components
    for (const comp of document.components) {
      if (comp.cryptoProperties?.assetType !== "certificate") continue;
      const ref =
        comp.cryptoProperties.certificateProperties?.signatureAlgorithmRef;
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
