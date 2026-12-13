/**
 * TRANSFORM-05 WP-CBOM-CPE — cpe/swid XML RT + no-invent.
 * Never invent CPE from algorithm names.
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

function cpeSwidDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-0000000000ce",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: "CBOM-CPE-SWID" }],
    },
    components: [
      {
        type: "library",
        "bom-ref": "pqcmigrate:pkg:cpe-swid",
        name: "fixture-lib",
        cpe: "cpe:2.3:a:example:fixture-lib:1.0.0:*:*:*:*:*:*:*",
        swid: {
          tagId: "example-fixture-lib",
          name: "fixture-lib",
          version: "1.0.0",
        },
      },
    ],
    dependencies: [{ ref: "pqcmigrate:pkg:cpe-swid" }],
  };
}

describe("TRANSFORM-05 CBOM cpe/swid XML fidelity", () => {
  it("round-trips cpe and swid subset", () => {
    const xml = serializeCbomToXml(cpeSwidDoc());
    expect(xml).toContain(
      "<cpe>cpe:2.3:a:example:fixture-lib:1.0.0:*:*:*:*:*:*:*</cpe>",
    );
    expect(xml).toMatch(/<swid\b[^>]*tagId="example-fixture-lib"/);
    expect(xml).toMatch(/<swid\b[^>]*name="fixture-lib"/);
    expect(xml).toMatch(/<swid\b[^>]*version="1.0.0"/);
    expect(validateCbomXmlDocument(xml).ok).toBe(true);

    const parsed = parseCbomFromXml(xml);
    expect(parsed.components[0]?.cpe).toBe(
      "cpe:2.3:a:example:fixture-lib:1.0.0:*:*:*:*:*:*:*",
    );
    expect(parsed.components[0]?.swid).toEqual({
      tagId: "example-fixture-lib",
      name: "fixture-lib",
      version: "1.0.0",
    });
  });

  it("does not invent cpe/swid when omitted", () => {
    const doc = cpeSwidDoc();
    delete doc.components[0]!.cpe;
    delete doc.components[0]!.swid;
    const xml = serializeCbomToXml(doc);
    expect(xml).not.toMatch(/<cpe>/);
    expect(xml).not.toMatch(/<swid\b/);
    const parsed = parseCbomFromXml(xml);
    expect(parsed.components[0]?.cpe).toBeUndefined();
    expect(parsed.components[0]?.swid).toBeUndefined();
  });

  it("omits whitespace-only cpe and incomplete swid (no invent)", () => {
    const doc = cpeSwidDoc();
    doc.components[0]!.cpe = "   ";
    doc.components[0]!.swid = { tagId: "", name: "x" };
    const xml = serializeCbomToXml(doc);
    expect(xml).not.toMatch(/<cpe>/);
    expect(xml).not.toMatch(/<swid\b/);
  });
});
