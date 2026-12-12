/**
 * CBOM-EX-011 — XML subset relatedCryptoMaterialProperties round-trip locks.
 * Never includes private/secret key material — metadata refs only.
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

const CBOM_EX_011 = "CBOM-EX-011" as const;

function materialDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000011",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_011 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:discovery:mat-ex011",
        name: "leaf-public-key",
        cryptoProperties: {
          assetType: "related-crypto-material",
          relatedCryptoMaterialProperties: {
            type: "public-key",
            id: "leaf-spk",
            state: "active",
            algorithmRef: "pqcmigrate:alg:rsa-2048",
            relatedCryptographicAssets: [
              {
                type: "algorithm",
                ref: "pqcmigrate:alg:rsa-2048",
              },
            ],
          },
        },
        properties: [
          {
            name: "pqcmigrate:discoveryAssetId",
            value: "mat-ex011",
          },
        ],
      },
    ],
    dependencies: [{ ref: "pqcmigrate:discovery:mat-ex011" }],
  };
}

describe("CBOM-EX-011 XML relatedCryptoMaterialProperties fidelity", () => {
  it("round-trips type/id/state/algorithmRef/relatedCryptographicAssets via XML", () => {
    const doc = materialDoc();
    const xml = serializeCbomToXml(doc);
    expect(xml).toContain("<relatedCryptoMaterialProperties>");
    expect(xml).toContain("<type>public-key</type>");
    expect(xml).toContain("<id>leaf-spk</id>");
    expect(xml).toContain("<state>active</state>");
    expect(xml).toContain(
      "<algorithmRef>pqcmigrate:alg:rsa-2048</algorithmRef>",
    );
    expect(xml).not.toMatch(/BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY/i);
    expect(xml).not.toMatch(/secret-key|private-key|password/i);
    expect(validateCbomXmlDocument(xml).ok).toBe(true);

    const parsed = parseCbomFromXml(xml);
    const mat =
      parsed.components[0]?.cryptoProperties?.relatedCryptoMaterialProperties;
    expect(mat).toEqual({
      type: "public-key",
      id: "leaf-spk",
      state: "active",
      algorithmRef: "pqcmigrate:alg:rsa-2048",
      relatedCryptographicAssets: [
        { type: "algorithm", ref: "pqcmigrate:alg:rsa-2048" },
      ],
    });
  });

  it("does not invent relatedCryptoMaterialProperties when absent", () => {
    const doc = materialDoc();
    delete doc.components[0]!.cryptoProperties!.relatedCryptoMaterialProperties;
    const parsed = parseCbomFromXml(serializeCbomToXml(doc));
    expect(
      parsed.components[0]?.cryptoProperties?.relatedCryptoMaterialProperties,
    ).toBeUndefined();
  });

  it("1.7→1.6 maps algorithm related asset to algorithmRef and drops non-algorithm related", () => {
    const doc = materialDoc();
    doc.components[0]!.cryptoProperties!.relatedCryptoMaterialProperties!.relatedCryptographicAssets =
      [
        { type: "algorithm", ref: "pqcmigrate:alg:rsa-2048" },
        { type: "certificate", ref: "pqcmigrate:discovery:cert-ex011" },
      ];
    const converted = convertCbomSpecVersion(doc, "1.6");
    expect(converted.document.specVersion).toBe("1.6");
    const rp =
      converted.document.components[0]?.cryptoProperties
        ?.relatedCryptoMaterialProperties;
    expect(rp?.algorithmRef).toBe("pqcmigrate:alg:rsa-2048");
    expect(rp?.relatedCryptographicAssets).toBeUndefined();
    expect(
      converted.losses.some((l) =>
        l.path.includes(
          "relatedCryptoMaterialProperties.relatedCryptographicAssets",
        ),
      ),
    ).toBe(true);
  });
});

