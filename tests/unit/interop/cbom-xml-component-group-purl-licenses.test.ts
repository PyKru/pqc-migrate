/**
 * CBOM-EX-046 — XML component group / purl / licenses RT + no-invent.
 * Complements EX-037 description + EX-038 externalRefs. Field-fidelity cycle
 * stays CBOM-EX-035. Never invent empty group/purl/licenses when omitted.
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

const CBOM_EX_046 = "CBOM-EX-046" as const;

function identityDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000046",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_046 }],
    },
    components: [
      {
        type: "library",
        "bom-ref": "pqcmigrate:pkg:ex046",
        name: "pqc-fixture",
        group: "org.example.pqc",
        purl: "pkg:npm/%40example%2Fpqc-fixture@1.2.3",
        description: "lab fixture — identity periphery XML",
        licenses: [
          { id: "Apache-2.0" },
          { name: "Example Named License" },
        ],
        externalReferences: [
          {
            type: "website",
            url: "https://example.invalid/pqc-fixture",
          },
        ],
      },
    ],
    dependencies: [{ ref: "pqcmigrate:pkg:ex046" }],
  };
}

describe("CBOM-EX-046 XML component group/purl/licenses fidelity", () => {
  it("round-trips group, purl, and licenses with id and name", () => {
    const xml = serializeCbomToXml(identityDoc());
    expect(xml).toContain("<group>org.example.pqc</group>");
    expect(xml).toContain(
      "<purl>pkg:npm/%40example%2Fpqc-fixture@1.2.3</purl>",
    );
    expect(xml).toContain("<licenses>");
    expect(xml).toContain("<id>Apache-2.0</id>");
    expect(xml).toContain("<name>Example Named License</name>");
    expect(validateCbomXmlDocument(xml).ok).toBe(true);

    const parsed = parseCbomFromXml(xml);
    expect(parsed.components[0]?.group).toBe("org.example.pqc");
    expect(parsed.components[0]?.purl).toBe(
      "pkg:npm/%40example%2Fpqc-fixture@1.2.3",
    );
    expect(parsed.components[0]?.licenses).toEqual([
      { id: "Apache-2.0" },
      { name: "Example Named License" },
    ]);
    expect(parsed.components[0]?.name).toBe("pqc-fixture");
  });

  it("does not invent group/purl/licenses when omitted", () => {
    const doc = identityDoc();
    delete doc.components[0]!.group;
    delete doc.components[0]!.purl;
    delete doc.components[0]!.licenses;
    delete doc.components[0]!.description;
    delete doc.components[0]!.externalReferences;
    const xml = serializeCbomToXml(doc);
    expect(xml).not.toMatch(/<group>/);
    expect(xml).not.toMatch(/<purl>/);
    expect(xml).not.toMatch(/<licenses>/);
    const parsed = parseCbomFromXml(xml);
    expect(parsed.components[0]?.group).toBeUndefined();
    expect(parsed.components[0]?.purl).toBeUndefined();
    expect(parsed.components[0]?.licenses).toBeUndefined();
  });

  it("omits empty-string group/purl and empty licenses array (no invent)", () => {
    const doc = identityDoc();
    doc.components[0]!.group = "";
    doc.components[0]!.purl = "";
    doc.components[0]!.licenses = [];
    const xml = serializeCbomToXml(doc);
    expect(xml).not.toMatch(/<group>/);
    expect(xml).not.toMatch(/<purl>/);
    expect(xml).not.toMatch(/<licenses>/);
    const parsed = parseCbomFromXml(xml);
    expect(parsed.components[0]?.group).toBeUndefined();
    expect(parsed.components[0]?.purl).toBeUndefined();
    expect(parsed.components[0]?.licenses).toBeUndefined();
  });

  it("retains EX-037 description + EX-038 externalRef url when co-present", () => {
    const xml = serializeCbomToXml(identityDoc());
    expect(xml).toContain(
      "<description>lab fixture — identity periphery XML</description>",
    );
    expect(xml).toContain("https://example.invalid/pqc-fixture");
    const parsed = parseCbomFromXml(xml);
    expect(parsed.components[0]?.description).toBe(
      "lab fixture — identity periphery XML",
    );
    expect(parsed.components[0]?.externalReferences).toEqual([
      {
        type: "website",
        url: "https://example.invalid/pqc-fixture",
      },
    ]);
    expect(parsed.components[0]?.group).toBe("org.example.pqc");
    expect(parsed.components[0]?.purl).toBe(
      "pkg:npm/%40example%2Fpqc-fixture@1.2.3",
    );
  });
});
