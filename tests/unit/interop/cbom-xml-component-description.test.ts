/**
 * CBOM-EX-037 — XML component description round-trip + no-invent.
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

const CBOM_EX_037 = "CBOM-EX-037" as const;

function descDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000037",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_037 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:discovery:alg-ex037",
        name: "ML-KEM-768",
        description: "lab fixture — NIST FIPS 203 ML-KEM-768",
        cryptoProperties: {
          assetType: "algorithm",
        },
      },
    ],
    dependencies: [{ ref: "pqcmigrate:discovery:alg-ex037" }],
  };
}

describe("CBOM-EX-037 XML component description fidelity", () => {
  it("round-trips component description", () => {
    const xml = serializeCbomToXml(descDoc());
    expect(xml).toContain(
      "<description>lab fixture — NIST FIPS 203 ML-KEM-768</description>",
    );
    expect(validateCbomXmlDocument(xml).ok).toBe(true);

    const parsed = parseCbomFromXml(xml);
    expect(parsed.components[0]?.description).toBe(
      "lab fixture — NIST FIPS 203 ML-KEM-768",
    );
  });

  it("does not invent description when omitted", () => {
    const doc = descDoc();
    delete doc.components[0]!.description;
    const xml = serializeCbomToXml(doc);
    expect(xml).not.toMatch(/<description>/);
    const parsed = parseCbomFromXml(xml);
    expect(parsed.components[0]?.description).toBeUndefined();
  });
});
