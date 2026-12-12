/**
 * CBOM-EX-034 — XML protocol type/version + relatedCryptographicAssets locks.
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

const CBOM_EX_034 = "CBOM-EX-034" as const;

function protocolDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000034",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_034 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:discovery:svc-ex034",
        name: "TLS",
        cryptoProperties: {
          assetType: "protocol",
          protocolProperties: {
            type: "tls",
            version: "1.3",
            relatedCryptographicAssets: [
              {
                type: "protocolCrypto",
                ref: "pqcmigrate:alg:aes-128-gcm",
              },
            ],
          },
        },
      },
    ],
    dependencies: [{ ref: "pqcmigrate:discovery:svc-ex034" }],
  };
}

describe("CBOM-EX-034 XML protocol type/version fidelity", () => {
  it("round-trips protocol type/version/relatedCryptographicAssets", () => {
    const xml = serializeCbomToXml(protocolDoc());
    expect(xml).toContain("<type>tls</type>");
    expect(xml).toContain("<version>1.3</version>");
    expect(xml).toContain("relatedCryptographicAssets");
    expect(validateCbomXmlDocument(xml).ok).toBe(true);

    const parsed = parseCbomFromXml(xml);
    const pp = parsed.components[0]?.cryptoProperties?.protocolProperties;
    expect(pp?.type).toBe("tls");
    expect(pp?.version).toBe("1.3");
    expect(pp?.relatedCryptographicAssets).toEqual([
      { type: "protocolCrypto", ref: "pqcmigrate:alg:aes-128-gcm" },
    ]);
  });

  it("does not invent type/version/related when omitted", () => {
    const doc = protocolDoc();
    delete doc.components[0]!.cryptoProperties!.protocolProperties!.type;
    delete doc.components[0]!.cryptoProperties!.protocolProperties!.version;
    delete doc.components[0]!.cryptoProperties!.protocolProperties!
      .relatedCryptographicAssets;

    const xml = serializeCbomToXml(doc);
    expect(xml).not.toMatch(/<type>/);
    const parsed = parseCbomFromXml(xml);
    const pp = parsed.components[0]?.cryptoProperties?.protocolProperties;
    expect(pp?.type).toBeUndefined();
    expect(pp?.version).toBeUndefined();
    expect(pp?.relatedCryptographicAssets).toBeUndefined();
  });
});
