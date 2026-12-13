/**
 * CBOM-EX-041 — XML metadata.component round-trip + no-invent.
 * Complements EX-040 tools; strips tools before matching root component
 * so nested tool components are not mistaken for metadata.component.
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

const CBOM_EX_041 = "CBOM-EX-041" as const;

function metaComponentDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000041",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      tools: {
        components: [
          {
            type: "application",
            name: "pqc-migrate-discovery-engine",
            version: "0.1.0",
          },
        ],
      },
      component: {
        type: "application",
        name: "pqc-migrate-discovery-inventory",
        version: "1.0.0",
      },
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_041 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:discovery:alg-ex041",
        name: "ML-KEM-768",
        cryptoProperties: {
          assetType: "algorithm",
        },
      },
    ],
    dependencies: [{ ref: "pqcmigrate:discovery:alg-ex041" }],
  };
}

describe("CBOM-EX-041 XML metadata.component fidelity", () => {
  it("round-trips metadata.component type/name/version alongside tools", () => {
    const xml = serializeCbomToXml(metaComponentDoc());
    expect(xml).toContain("<tools>");
    expect(xml).toContain("<name>pqc-migrate-discovery-inventory</name>");
    expect(xml).toContain("<version>1.0.0</version>");
    expect(validateCbomXmlDocument(xml).ok).toBe(true);

    const parsed = parseCbomFromXml(xml);
    expect(parsed.metadata.component).toEqual({
      type: "application",
      name: "pqc-migrate-discovery-inventory",
      version: "1.0.0",
    });
    // Tools still restored (EX-040); not confused with root metadata.component.
    expect(parsed.metadata.tools?.components).toEqual([
      {
        type: "application",
        name: "pqc-migrate-discovery-engine",
        version: "0.1.0",
      },
    ]);
    expect(parsed.components).toHaveLength(1);
    expect(parsed.components[0]?.["bom-ref"]).toBe(
      "pqcmigrate:discovery:alg-ex041",
    );
  });

  it("does not invent metadata.component when omitted", () => {
    const doc = metaComponentDoc();
    delete doc.metadata.component;
    const xml = serializeCbomToXml(doc);
    // tools still present; root metadata.component absent
    expect(xml).toContain("<tools>");
    const parsed = parseCbomFromXml(xml);
    expect(parsed.metadata.component).toBeUndefined();
    expect(parsed.metadata.tools?.components?.[0]?.name).toBe(
      "pqc-migrate-discovery-engine",
    );
  });
});
