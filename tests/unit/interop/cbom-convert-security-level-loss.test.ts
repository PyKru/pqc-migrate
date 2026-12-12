/**
 * CBOM-EX-019 — 1.7→1.6 conversion loss locks for algorithmProperties
 * implementationPlatform / classicalSecurityLevel / nistQuantumSecurityLevel.
 * Explicit loss records; never silent drop. Preserves executionEnvironment +
 * cryptoFunctions when present (1.6 schema also carries them).
 */
import { describe, expect, it } from "vitest";
import {
  CBOM_BOM_FORMAT,
  CBOM_SPEC_VERSION_1_7,
  type CbomDocument,
} from "../../../core/interop/cbom/types";
import { convertCbomSpecVersion } from "../../../core/interop/cbom/convert";
import { validateCbomAgainstOfficialSchema } from "../../../core/interop/cbom/schema-validate";

const CBOM_EX_019 = "CBOM-EX-019" as const;

function algoDoc17(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000019",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_019 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:alg:ml-kem-768-ex019",
        name: "ML-KEM-768",
        cryptoProperties: {
          assetType: "algorithm",
          algorithmProperties: {
            primitive: "kem",
            algorithmFamily: "ML-KEM",
            parameterSetIdentifier: "ML-KEM-768",
            executionEnvironment: "software-plain-ram",
            implementationPlatform: "generic",
            classicalSecurityLevel: 192,
            nistQuantumSecurityLevel: 3,
            cryptoFunctions: ["keygen", "encapsulate", "decapsulate"],
          },
        },
      },
    ],
    dependencies: [{ ref: "pqcmigrate:alg:ml-kem-768-ex019" }],
  };
}

describe("CBOM-EX-019 1.7→1.6 algorithm security-level conversion losses", () => {
  it("records explicit losses and strips platform/security levels", () => {
    const converted = convertCbomSpecVersion(algoDoc17(), "1.6");
    expect(converted.toSpecVersion).toBe("1.6");
    expect(converted.lossy).toBe(true);
    expect(validateCbomAgainstOfficialSchema(converted.document).ok).toBe(true);

    const fields = converted.losses.map((l) => l.field);
    expect(fields).toContain("implementationPlatform");
    expect(fields).toContain("classicalSecurityLevel");
    expect(fields).toContain("nistQuantumSecurityLevel");

    const ap =
      converted.document.components[0]?.cryptoProperties?.algorithmProperties;
    expect(ap?.implementationPlatform).toBeUndefined();
    expect(ap?.classicalSecurityLevel).toBeUndefined();
    expect(ap?.nistQuantumSecurityLevel).toBeUndefined();
  });

  it("preserves executionEnvironment + cryptoFunctions on 1.7→1.6", () => {
    const converted = convertCbomSpecVersion(algoDoc17(), "1.6");
    const ap =
      converted.document.components[0]?.cryptoProperties?.algorithmProperties;
    expect(ap?.executionEnvironment).toBe("software-plain-ram");
    expect(ap?.cryptoFunctions).toEqual([
      "keygen",
      "encapsulate",
      "decapsulate",
    ]);
    expect(
      converted.losses.some(
        (l) =>
          l.field === "executionEnvironment" || l.field === "cryptoFunctions",
      ),
    ).toBe(false);
  });

  it("does not invent losses when platform/security levels are absent", () => {
    const doc = algoDoc17();
    const ap = doc.components[0]!.cryptoProperties!.algorithmProperties!;
    delete ap.implementationPlatform;
    delete ap.classicalSecurityLevel;
    delete ap.nistQuantumSecurityLevel;
    const converted = convertCbomSpecVersion(doc, "1.6");
    expect(
      converted.losses.some(
        (l) =>
          l.field === "implementationPlatform" ||
          l.field === "classicalSecurityLevel" ||
          l.field === "nistQuantumSecurityLevel",
      ),
    ).toBe(false);
  });
});
