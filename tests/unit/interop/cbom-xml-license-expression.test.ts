/**
 * CBOM-EX-048 — license expression XML RT + no-invent.
 * Complements EX-046 id|name. Field-fidelity cycle stays CBOM-EX-035.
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

const CBOM_EX_048 = "CBOM-EX-048" as const;

function expressionDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000048",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_048 }],
    },
    components: [
      {
        type: "library",
        "bom-ref": "pqcmigrate:pkg:ex048",
        name: "expr-fixture",
        licenses: [
          { id: "MIT" },
          { expression: "Apache-2.0 OR MIT" },
        ],
      },
    ],
    dependencies: [{ ref: "pqcmigrate:pkg:ex048" }],
  };
}

describe("CBOM-EX-048 XML license expression fidelity", () => {
  it("round-trips license expression alongside id", () => {
    const xml = serializeCbomToXml(expressionDoc());
    expect(xml).toContain("<id>MIT</id>");
    expect(xml).toContain("<expression>Apache-2.0 OR MIT</expression>");
    expect(validateCbomXmlDocument(xml).ok).toBe(true);
    const parsed = parseCbomFromXml(xml);
    expect(parsed.components[0]?.licenses).toEqual([
      { id: "MIT" },
      { expression: "Apache-2.0 OR MIT" },
    ]);
  });

  it("does not invent expression when omitted", () => {
    const doc = expressionDoc();
    doc.components[0]!.licenses = [{ id: "Apache-2.0" }];
    const xml = serializeCbomToXml(doc);
    expect(xml).not.toMatch(/<expression>/);
    expect(parseCbomFromXml(xml).components[0]?.licenses).toEqual([
      { id: "Apache-2.0" },
    ]);
  });

  it("omits whitespace-only expression", () => {
    const doc = expressionDoc();
    doc.components[0]!.licenses = [{ expression: "   " }];
    const xml = serializeCbomToXml(doc);
    expect(xml).not.toMatch(/<licenses>/);
  });
});
