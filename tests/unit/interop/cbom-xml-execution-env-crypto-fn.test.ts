/**
 * CBOM-EX-017 — XML subset algorithmProperties executionEnvironment +
 * cryptoFunctions round-trip locks (no invent when absent).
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

const CBOM_EX_017 = "CBOM-EX-017" as const;

function algoDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000017",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_017 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:alg:ml-kem-768-ex017",
        name: "ML-KEM-768",
        cryptoProperties: {
          assetType: "algorithm",
          algorithmProperties: {
            primitive: "kem",
            algorithmFamily: "ml-kem",
            parameterSetIdentifier: "ML-KEM-768",
            executionEnvironment: "software",
            cryptoFunctions: ["keygen", "encapsulate", "decapsulate"],
          },
        },
      },
    ],
    dependencies: [{ ref: "pqcmigrate:alg:ml-kem-768-ex017" }],
  };
}

describe("CBOM-EX-017 XML executionEnvironment + cryptoFunctions fidelity", () => {
  it("round-trips executionEnvironment + cryptoFunctions", () => {
    const doc = algoDoc();
    const xml = serializeCbomToXml(doc);
    expect(xml).toContain(
      "<executionEnvironment>software</executionEnvironment>",
    );
    expect(xml).toContain("<cryptoFunctions>");
    expect(xml).toContain("<cryptoFunction>keygen</cryptoFunction>");
    expect(xml).toContain("<cryptoFunction>encapsulate</cryptoFunction>");
    expect(xml).toContain("<cryptoFunction>decapsulate</cryptoFunction>");
    expect(validateCbomXmlDocument(xml).ok).toBe(true);

    const parsed = parseCbomFromXml(xml);
    const ap = parsed.components[0]?.cryptoProperties?.algorithmProperties;
    expect(ap?.executionEnvironment).toBe("software");
    expect(ap?.cryptoFunctions).toEqual([
      "keygen",
      "encapsulate",
      "decapsulate",
    ]);
  });

  it("does not invent executionEnvironment / cryptoFunctions when absent", () => {
    const doc = algoDoc();
    const ap = doc.components[0]!.cryptoProperties!.algorithmProperties!;
    delete ap.executionEnvironment;
    delete ap.cryptoFunctions;
    const xml = serializeCbomToXml(doc);
    expect(xml).not.toContain("<executionEnvironment>");
    expect(xml).not.toContain("<cryptoFunctions>");
    const parsed = parseCbomFromXml(xml);
    const out = parsed.components[0]?.cryptoProperties?.algorithmProperties;
    expect(out?.executionEnvironment).toBeUndefined();
    expect(out?.cryptoFunctions).toBeUndefined();
  });
});
