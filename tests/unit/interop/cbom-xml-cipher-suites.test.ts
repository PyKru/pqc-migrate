/**
 * CBOM-EX-007 — XML subset cipherSuites / cryptoRefArray round-trip locks.
 */
import { describe, expect, it } from "vitest";
import {
  CBOM_BOM_FORMAT,
  CBOM_SPEC_VERSION_1_7,
  type CbomDocument,
} from "../../../core/interop/cbom/types";
import {
  parseCbomFromXml,
  serializeCbomToXml,
  validateCbomXmlDocument,
} from "../../../core/interop/cbom/xml";
import { convertCbomSpecVersion } from "../../../core/interop/cbom/convert";

const CBOM_EX_007 = "CBOM-EX-007" as const;

function protocolDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000007",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_007 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:discovery:svc-ex007",
        name: "TLS_AES_128_GCM_SHA256",
        cryptoProperties: {
          assetType: "protocol",
          protocolProperties: {
            type: "tls",
            version: "1.3",
            cipherSuites: [
              {
                name: "TLS_AES_128_GCM_SHA256",
                algorithms: ["AES-128-GCM", "SHA-256"],
                identifiers: ["0x1301"],
              },
            ],
            cryptoRefArray: ["pqcmigrate:alg:aes-128-gcm"],
            relatedCryptographicAssets: [
              {
                type: "relatedCryptoMaterial",
                ref: "pqcmigrate:discovery:cert-ex007",
              },
            ],
          },
        },
        properties: [
          {
            name: "pqcmigrate:negotiatedCipher",
            value: "TLS_AES_128_GCM_SHA256",
          },
        ],
      },
    ],
    dependencies: [{ ref: "pqcmigrate:discovery:svc-ex007" }],
  };
}

describe("CBOM-EX-007 XML cipherSuites fidelity", () => {
  it("round-trips cipherSuites name/algorithms/identifiers via XML", () => {
    const doc = protocolDoc();
    const xml = serializeCbomToXml(doc);
    expect(xml).toContain("<cipherSuites>");
    expect(xml).toContain("<cipherSuite>");
    expect(xml).toContain("<identifiers>");
    expect(xml).toContain("<identifier>0x1301</identifier>");
    expect(validateCbomXmlDocument(xml).ok).toBe(true);

    const parsed = parseCbomFromXml(xml);
    const proto =
      parsed.components[0]?.cryptoProperties?.protocolProperties;
    expect(proto?.cipherSuites).toEqual([
      {
        name: "TLS_AES_128_GCM_SHA256",
        algorithms: ["AES-128-GCM", "SHA-256"],
        identifiers: ["0x1301"],
      },
    ]);
    expect(proto?.cryptoRefArray).toEqual(["pqcmigrate:alg:aes-128-gcm"]);
    expect(proto?.relatedCryptographicAssets?.[0]?.ref).toBe(
      "pqcmigrate:discovery:cert-ex007",
    );
  });

  it("does not invent cipherSuites when wire protocol has none", () => {
    const doc = protocolDoc();
    delete doc.components[0]!.cryptoProperties!.protocolProperties!.cipherSuites;
    const parsed = parseCbomFromXml(serializeCbomToXml(doc));
    expect(
      parsed.components[0]?.cryptoProperties?.protocolProperties?.cipherSuites,
    ).toBeUndefined();
  });

  it("1.7→1.6 convert still drops cipherSuites with detectable loss", () => {
    const converted = convertCbomSpecVersion(protocolDoc(), "1.6");
    expect(converted.lossy).toBe(true);
    expect(
      converted.losses.some((l) => l.field === "cipherSuites"),
    ).toBe(true);
    const pp =
      converted.document.components[0]?.cryptoProperties?.protocolProperties;
    expect(pp?.cipherSuites).toBeUndefined();
  });
});
