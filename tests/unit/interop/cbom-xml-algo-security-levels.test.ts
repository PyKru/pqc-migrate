/**
 * CBOM-EX-013 — XML subset algorithmProperties platform + security-level
 * round-trip locks (implementationPlatform / classicalSecurityLevel /
 * nistQuantumSecurityLevel).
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

const CBOM_EX_013 = "CBOM-EX-013" as const;

function algoDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000013",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_013 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:alg:ml-kem-768",
        name: "ML-KEM-768",
        cryptoProperties: {
          assetType: "algorithm",
          algorithmProperties: {
            primitive: "kem",
            algorithmFamily: "ml-kem",
            parameterSetIdentifier: "ML-KEM-768",
            executionEnvironment: "software",
            implementationPlatform: "generic",
            classicalSecurityLevel: 192,
            nistQuantumSecurityLevel: 3,
            cryptoFunctions: ["keygen", "encapsulate", "decapsulate"],
          },
        },
      },
    ],
    dependencies: [{ ref: "pqcmigrate:alg:ml-kem-768" }],
  };
}

describe("CBOM-EX-013 XML algorithm security-level fidelity", () => {
  it("round-trips implementationPlatform + classical/nist security levels", () => {
    const doc = algoDoc();
    const xml = serializeCbomToXml(doc);
    expect(xml).toContain(
      "<implementationPlatform>generic</implementationPlatform>",
    );
    expect(xml).toContain("<classicalSecurityLevel>192</classicalSecurityLevel>");
    expect(xml).toContain(
      "<nistQuantumSecurityLevel>3</nistQuantumSecurityLevel>",
    );
    expect(validateCbomXmlDocument(xml).ok).toBe(true);

    const parsed = parseCbomFromXml(xml);
    const ap = parsed.components[0]?.cryptoProperties?.algorithmProperties;
    expect(ap?.implementationPlatform).toBe("generic");
    expect(ap?.classicalSecurityLevel).toBe(192);
    expect(ap?.nistQuantumSecurityLevel).toBe(3);
    expect(ap?.executionEnvironment).toBe("software");
    expect(ap?.parameterSetIdentifier).toBe("ML-KEM-768");
  });

  it("does not invent platform / security levels when absent", () => {
    const doc = algoDoc();
    const ap = doc.components[0]!.cryptoProperties!.algorithmProperties!;
    delete ap.implementationPlatform;
    delete ap.classicalSecurityLevel;
    delete ap.nistQuantumSecurityLevel;
    const parsed = parseCbomFromXml(serializeCbomToXml(doc));
    const out = parsed.components[0]?.cryptoProperties?.algorithmProperties;
    expect(out?.implementationPlatform).toBeUndefined();
    expect(out?.classicalSecurityLevel).toBeUndefined();
    expect(out?.nistQuantumSecurityLevel).toBeUndefined();
  });
});
