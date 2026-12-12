/**
 * CBOM-EX-026 — 1.7→1.6 conversion loss locks for protocolProperties.type
 * remap (1.7-only → other) and non-protocolCrypto relatedCryptographicAssets
 * projected into cryptoRefArray without type. Explicit losses; never silent.
 * protocolCrypto related projects refs without inventing a type-loss.
 */
import { describe, expect, it } from "vitest";
import {
  CBOM_BOM_FORMAT,
  CBOM_SPEC_VERSION_1_7,
  type CbomDocument,
} from "../../../core/interop/cbom/types";
import { convertCbomSpecVersion } from "../../../core/interop/cbom/convert";
import { validateCbomAgainstOfficialSchema } from "../../../core/interop/cbom/schema-validate";

const CBOM_EX_026 = "CBOM-EX-026" as const;

function protocolDoc17(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000026",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_026 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:alg:aes-128-gcm-ex026",
        name: "AES-128-GCM",
        cryptoProperties: {
          assetType: "algorithm",
          algorithmProperties: {
            primitive: "ae",
            algorithmFamily: "AES",
            parameterSetIdentifier: "AES-128",
          },
        },
      },
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:discovery:proto-ex026",
        name: "QUIC endpoint",
        cryptoProperties: {
          assetType: "protocol",
          protocolProperties: {
            type: "quic",
            version: "1",
            relatedCryptographicAssets: [
              {
                type: "protocolCrypto",
                ref: "pqcmigrate:alg:aes-128-gcm-ex026",
              },
              {
                type: "certificate",
                ref: "pqcmigrate:discovery:cert-ex026",
              },
            ],
          },
        },
      },
    ],
    dependencies: [
      { ref: "pqcmigrate:alg:aes-128-gcm-ex026" },
      {
        ref: "pqcmigrate:discovery:proto-ex026",
        dependsOn: ["pqcmigrate:alg:aes-128-gcm-ex026"],
      },
    ],
  };
}

describe("CBOM-EX-026 1.7→1.6 protocol type/related conversion losses", () => {
  it("records quic→other type loss + exotic related projection; keeps cryptoRefArray", () => {
    const converted = convertCbomSpecVersion(protocolDoc17(), "1.6");
    expect(converted.toSpecVersion).toBe("1.6");
    expect(converted.lossy).toBe(true);
    expect(validateCbomAgainstOfficialSchema(converted.document).ok).toBe(true);

    expect(
      converted.losses.some(
        (l) =>
          l.field === "type" &&
          l.reason.includes("quic") &&
          l.reason.includes("other"),
      ),
    ).toBe(true);
    expect(
      converted.losses.some(
        (l) =>
          l.field === "relatedCryptographicAssets" &&
          l.reason.includes("certificate"),
      ),
    ).toBe(true);

    const proto = converted.document.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:proto-ex026",
    )?.cryptoProperties?.protocolProperties;
    expect(proto?.type).toBe("other");
    expect(proto?.relatedCryptographicAssets).toBeUndefined();
    expect(proto?.cryptoRefArray?.sort()).toEqual(
      [
        "pqcmigrate:alg:aes-128-gcm-ex026",
        "pqcmigrate:discovery:cert-ex026",
      ].sort(),
    );
  });

  it("does not invent type/related losses when type stays 1.6-valid and related is protocolCrypto-only", () => {
    const doc = protocolDoc17();
    const pp = doc.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:proto-ex026",
    )!.cryptoProperties!.protocolProperties!;
    pp.type = "tls";
    pp.relatedCryptographicAssets = [
      {
        type: "protocolCrypto",
        ref: "pqcmigrate:alg:aes-128-gcm-ex026",
      },
    ];

    const converted = convertCbomSpecVersion(doc, "1.6");
    expect(
      converted.losses.some(
        (l) =>
          l.field === "type" ||
          (l.field === "relatedCryptographicAssets" &&
            l.path.includes("protocolProperties")),
      ),
    ).toBe(false);
    const proto = converted.document.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:proto-ex026",
    )?.cryptoProperties?.protocolProperties;
    expect(proto?.type).toBe("tls");
    expect(proto?.cryptoRefArray).toEqual([
      "pqcmigrate:alg:aes-128-gcm-ex026",
    ]);
  });
});
