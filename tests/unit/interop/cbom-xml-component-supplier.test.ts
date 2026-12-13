/**
 * CBOM-EX-047 — component supplier XML RT + no-invent.
 * Field-fidelity cycle stays CBOM-EX-035.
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

const CBOM_EX_047 = "CBOM-EX-047" as const;

function supplierDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000047",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_047 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:discovery:alg-ex047",
        name: "ML-KEM-768",
        supplier: {
          name: "Example Supplier Org",
          url: "https://supplier.example.invalid",
        },
        cryptoProperties: { assetType: "algorithm" },
      },
    ],
    dependencies: [{ ref: "pqcmigrate:discovery:alg-ex047" }],
  };
}

describe("CBOM-EX-047 XML component supplier fidelity", () => {
  it("round-trips supplier name and url", () => {
    const xml = serializeCbomToXml(supplierDoc());
    expect(xml).toContain("<supplier>");
    expect(xml).toContain("<name>Example Supplier Org</name>");
    expect(xml).toContain("<url>https://supplier.example.invalid</url>");
    expect(validateCbomXmlDocument(xml).ok).toBe(true);
    const parsed = parseCbomFromXml(xml);
    expect(parsed.components[0]?.supplier).toEqual({
      name: "Example Supplier Org",
      url: "https://supplier.example.invalid",
    });
    expect(parsed.components[0]?.name).toBe("ML-KEM-768");
  });

  it("does not invent supplier when omitted", () => {
    const doc = supplierDoc();
    delete doc.components[0]!.supplier;
    const xml = serializeCbomToXml(doc);
    expect(xml).not.toMatch(/<supplier>/);
    expect(parseCbomFromXml(xml).components[0]?.supplier).toBeUndefined();
  });

  it("omits whitespace-only supplier fields", () => {
    const doc = supplierDoc();
    doc.components[0]!.supplier = { name: "   ", url: "  " };
    const xml = serializeCbomToXml(doc);
    expect(xml).not.toMatch(/<supplier>/);
  });
});
