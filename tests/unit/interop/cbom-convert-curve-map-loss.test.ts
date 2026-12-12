/**
 * CBOM-EX-030 — 1.6→1.7 conversion loss locks for deprecated
 * algorithmProperties.curve: unmappable values drop with explicit loss;
 * mappable values project to ellipticCurve without inventing a loss.
 */
import { describe, expect, it } from "vitest";
import {
  CBOM_BOM_FORMAT,
  CBOM_SPEC_VERSION_1_6,
  type CbomDocument,
} from "../../../core/interop/cbom/types";
import { convertCbomSpecVersion } from "../../../core/interop/cbom/convert";
import { validateCbomAgainstOfficialSchema } from "../../../core/interop/cbom/schema-validate";

const CBOM_EX_030 = "CBOM-EX-030" as const;

function curveDoc16(curve: string): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_6,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000030",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_030 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:alg:ec-ex030",
        name: "ECDH",
        cryptoProperties: {
          assetType: "algorithm",
          algorithmProperties: {
            primitive: "key-agree",
            parameterSetIdentifier: curve,
            curve,
          },
        },
      },
    ],
    dependencies: [{ ref: "pqcmigrate:alg:ec-ex030" }],
  };
}

describe("CBOM-EX-030 1.6→1.7 deprecated curve map losses", () => {
  it("records loss and drops unmappable deprecated curve", () => {
    const converted = convertCbomSpecVersion(
      curveDoc16("custom-unregistered-curve"),
      "1.7",
    );
    expect(converted.toSpecVersion).toBe("1.7");
    expect(converted.lossy).toBe(true);
    expect(validateCbomAgainstOfficialSchema(converted.document).ok).toBe(true);

    expect(
      converted.losses.some(
        (l) =>
          l.field === "curve" &&
          l.reason.includes("custom-unregistered-curve") &&
          l.reason.includes("ellipticCurve"),
      ),
    ).toBe(true);

    const ap = converted.document.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:alg:ec-ex030",
    )?.cryptoProperties?.algorithmProperties;
    expect(ap?.curve).toBeUndefined();
    expect(ap?.ellipticCurve).toBeUndefined();
  });

  it("maps known deprecated curve to ellipticCurve without inventing a loss", () => {
    const converted = convertCbomSpecVersion(curveDoc16("P-256"), "1.7");
    expect(converted.toSpecVersion).toBe("1.7");
    expect(validateCbomAgainstOfficialSchema(converted.document).ok).toBe(true);
    expect(
      converted.losses.some((l) => l.field === "curve"),
    ).toBe(false);

    const ap = converted.document.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:alg:ec-ex030",
    )?.cryptoProperties?.algorithmProperties;
    expect(ap?.curve).toBeUndefined();
    expect(ap?.ellipticCurve).toBe("nist/P-256");
  });
});
