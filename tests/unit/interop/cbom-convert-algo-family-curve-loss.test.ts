/**
 * CBOM-EX-023 — 1.7→1.6 conversion loss locks for algorithmProperties
 * algorithmFamily / ellipticCurve (projected to deprecated curve) / key-wrap→other.
 * Explicit loss records; never silent.
 */
import { describe, expect, it } from "vitest";
import {
  CBOM_BOM_FORMAT,
  CBOM_SPEC_VERSION_1_7,
  type CbomDocument,
} from "../../../core/interop/cbom/types";
import { convertCbomSpecVersion } from "../../../core/interop/cbom/convert";
import { validateCbomAgainstOfficialSchema } from "../../../core/interop/cbom/schema-validate";

const CBOM_EX_023 = "CBOM-EX-023" as const;

function algoFamilyCurveDoc17(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000023",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_023 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:alg:ecdh-p256-ex023",
        name: "ECDH-P-256",
        cryptoProperties: {
          assetType: "algorithm",
          algorithmProperties: {
            primitive: "key-agree",
            algorithmFamily: "ECDH",
            parameterSetIdentifier: "P-256",
            ellipticCurve: "secg/secp256r1",
          },
        },
      },
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:alg:aes-kw-ex023",
        name: "AES-KW",
        cryptoProperties: {
          assetType: "algorithm",
          algorithmProperties: {
            primitive: "key-wrap",
            algorithmFamily: "AES",
            parameterSetIdentifier: "AES-128",
          },
        },
      },
    ],
    dependencies: [
      { ref: "pqcmigrate:alg:ecdh-p256-ex023" },
      { ref: "pqcmigrate:alg:aes-kw-ex023" },
    ],
  };
}

describe("CBOM-EX-023 1.7→1.6 algorithmFamily/ellipticCurve/key-wrap losses", () => {
  it("records family + curve projection + key-wrap→other losses", () => {
    const converted = convertCbomSpecVersion(algoFamilyCurveDoc17(), "1.6");
    expect(converted.toSpecVersion).toBe("1.6");
    expect(converted.lossy).toBe(true);
    expect(validateCbomAgainstOfficialSchema(converted.document).ok).toBe(true);

    const fields = converted.losses.map((l) => l.field);
    expect(fields).toContain("algorithmFamily");
    expect(fields).toContain("ellipticCurve");
    expect(fields).toContain("primitive");
    expect(
      converted.losses.some(
        (l) =>
          l.field === "primitive" && l.reason.includes("key-wrap"),
      ),
    ).toBe(true);

    const ecdh = converted.document.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:alg:ecdh-p256-ex023",
    )?.cryptoProperties?.algorithmProperties;
    expect(ecdh?.algorithmFamily).toBeUndefined();
    expect(ecdh?.ellipticCurve).toBeUndefined();
    expect(ecdh?.curve).toBe("secg/secp256r1");
    expect(ecdh?.primitive).toBe("key-agree");

    const kw = converted.document.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:alg:aes-kw-ex023",
    )?.cryptoProperties?.algorithmProperties;
    expect(kw?.primitive).toBe("other");
    expect(kw?.algorithmFamily).toBeUndefined();
  });

  it("does not invent family/curve/key-wrap losses when absent", () => {
    const doc = algoFamilyCurveDoc17();
    for (const c of doc.components) {
      const ap = c.cryptoProperties!.algorithmProperties!;
      delete ap.algorithmFamily;
      delete ap.ellipticCurve;
      if (ap.primitive === "key-wrap") ap.primitive = "enc";
    }
    const converted = convertCbomSpecVersion(doc, "1.6");
    expect(
      converted.losses.some(
        (l) =>
          l.field === "algorithmFamily" ||
          l.field === "ellipticCurve" ||
          (l.field === "primitive" && l.reason.includes("key-wrap")),
      ),
    ).toBe(false);
  });
});
