/**
 * CBOM-EX-028 — 1.7→1.6 conversion loss locks for relatedCryptoMaterialProperties
 * relatedCryptographicAssets: algorithm type projects to algorithmRef; exotic
 * types record explicit losses and are dropped. Never silent.
 */
import { describe, expect, it } from "vitest";
import {
  CBOM_BOM_FORMAT,
  CBOM_SPEC_VERSION_1_7,
  type CbomDocument,
} from "../../../core/interop/cbom/types";
import { convertCbomSpecVersion } from "../../../core/interop/cbom/convert";
import { validateCbomAgainstOfficialSchema } from "../../../core/interop/cbom/schema-validate";

const CBOM_EX_028 = "CBOM-EX-028" as const;

function relatedMaterialDoc17(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000028",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_028 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:alg:rsa-2048-ex028",
        name: "RSA-2048",
        cryptoProperties: {
          assetType: "algorithm",
          algorithmProperties: {
            primitive: "pke",
            algorithmFamily: "RSA",
            parameterSetIdentifier: "RSA-2048",
          },
        },
      },
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:related:pubkey-ex028",
        name: "leaf-public-key",
        cryptoProperties: {
          assetType: "related-crypto-material",
          relatedCryptoMaterialProperties: {
            type: "public-key",
            id: "leaf-pubkey-ex028",
            relatedCryptographicAssets: [
              {
                type: "algorithm",
                ref: "pqcmigrate:alg:rsa-2048-ex028",
              },
              {
                type: "certificate",
                ref: "pqcmigrate:discovery:cert-ex028",
              },
            ],
          },
        },
      },
    ],
    dependencies: [
      { ref: "pqcmigrate:alg:rsa-2048-ex028" },
      {
        ref: "pqcmigrate:related:pubkey-ex028",
        dependsOn: ["pqcmigrate:alg:rsa-2048-ex028"],
      },
    ],
  };
}

describe("CBOM-EX-028 1.7→1.6 relatedCryptoMaterial conversion losses", () => {
  it("records exotic related loss; projects algorithm to algorithmRef", () => {
    const converted = convertCbomSpecVersion(relatedMaterialDoc17(), "1.6");
    expect(converted.toSpecVersion).toBe("1.6");
    expect(converted.lossy).toBe(true);
    expect(validateCbomAgainstOfficialSchema(converted.document).ok).toBe(true);

    expect(
      converted.losses.some(
        (l) =>
          l.field === "relatedCryptographicAssets" &&
          l.path.includes("relatedCryptoMaterialProperties") &&
          l.reason.includes("certificate"),
      ),
    ).toBe(true);

    const mat = converted.document.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:related:pubkey-ex028",
    )?.cryptoProperties?.relatedCryptoMaterialProperties;
    expect(mat?.relatedCryptographicAssets).toBeUndefined();
    expect(mat?.algorithmRef).toBe("pqcmigrate:alg:rsa-2048-ex028");
    expect(mat?.type).toBe("public-key");
  });

  it("does not invent related losses when related is algorithm-only", () => {
    const doc = relatedMaterialDoc17();
    const rp = doc.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:related:pubkey-ex028",
    )!.cryptoProperties!.relatedCryptoMaterialProperties!;
    rp.relatedCryptographicAssets = [
      {
        type: "algorithm",
        ref: "pqcmigrate:alg:rsa-2048-ex028",
      },
    ];

    const converted = convertCbomSpecVersion(doc, "1.6");
    expect(
      converted.losses.some(
        (l) =>
          l.field === "relatedCryptographicAssets" &&
          l.path.includes("relatedCryptoMaterialProperties"),
      ),
    ).toBe(false);
    const mat = converted.document.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:related:pubkey-ex028",
    )?.cryptoProperties?.relatedCryptoMaterialProperties;
    expect(mat?.algorithmRef).toBe("pqcmigrate:alg:rsa-2048-ex028");
    expect(mat?.relatedCryptographicAssets).toBeUndefined();
  });
});
