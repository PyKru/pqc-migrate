/**
 * CBOM-EX-040 — XML metadata.tools round-trip + no-invent.
 * Preserves ingest toolMeta provenance after JSON→XML→JSON
 * (prior subset silently dropped tools → unknown-cbom-producer).
 */
import { describe, expect, it } from "vitest";
import {
  CBOM_BOM_FORMAT,
  CBOM_SPEC_VERSION_1_7,
  type CbomDocument,
} from "../../../core/interop/cbom/types";
import { ingestCbom } from "../../../core/interop/cbom/ingest";
import {
  parseCbomFromXml,
  serializeCbomToXml,
  validateCbomXmlDocument,
} from "../../../core/interop/cbom/xml";

const CBOM_EX_040 = "CBOM-EX-040" as const;

function toolsDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000040",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      tools: {
        components: [
          {
            type: "application",
            name: "pqc-migrate",
            version: "0.1.0",
          },
        ],
      },
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_040 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:discovery:alg-ex040",
        name: "ML-KEM-768",
        cryptoProperties: {
          assetType: "algorithm",
        },
      },
    ],
    dependencies: [{ ref: "pqcmigrate:discovery:alg-ex040" }],
  };
}

describe("CBOM-EX-040 XML metadata.tools fidelity", () => {
  it("round-trips metadata.tools components type/name/version", () => {
    const xml = serializeCbomToXml(toolsDoc());
    expect(xml).toContain("<tools>");
    expect(xml).toContain('<component type="application">');
    expect(xml).toContain("<name>pqc-migrate</name>");
    expect(xml).toContain("<version>0.1.0</version>");
    expect(validateCbomXmlDocument(xml).ok).toBe(true);

    const parsed = parseCbomFromXml(xml);
    expect(parsed.metadata.tools?.components).toEqual([
      { type: "application", name: "pqc-migrate", version: "0.1.0" },
    ]);
    // BOM components still parsed (tools nested components not mistaken).
    expect(parsed.components).toHaveLength(1);
    expect(parsed.components[0]?.["bom-ref"]).toBe(
      "pqcmigrate:discovery:alg-ex040",
    );
  });

  it("does not invent metadata.tools when omitted", () => {
    const doc = toolsDoc();
    delete doc.metadata.tools;
    const xml = serializeCbomToXml(doc);
    expect(xml).not.toMatch(/<tools>/);
    const parsed = parseCbomFromXml(xml);
    expect(parsed.metadata.tools).toBeUndefined();
  });

  it("preserves ingest provenance.tool from metadata.tools after XML RT", () => {
    const xml = serializeCbomToXml(toolsDoc());
    const parsed = parseCbomFromXml(xml);
    const ingested = ingestCbom(parsed);
    expect(ingested.ok).toBe(true);
    const asset = ingested.assets[0];
    expect(asset?.provenance.tool).toBe("pqc-migrate");
    expect(asset?.provenance.toolVersion).toBe("0.1.0");
  });
});
