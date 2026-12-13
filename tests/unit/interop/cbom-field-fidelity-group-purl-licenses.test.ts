/**
 * CBOM-EX-050 — group/purl/licenses Wire→DTO + whitespace emit hygiene.
 * Field-fidelity cycle stays CBOM-EX-035.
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
} from "../../../core/interop/cbom/xml";
import { CBOM_FIELD_FIDELITY_CYCLE_ID } from "../../../capabilities/discovery/cbom-field-fidelity";

const CBOM_EX_050 = "CBOM-EX-050" as const;

function identityDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000050",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_050 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:discovery:pkg-ex050",
        name: "fixture",
        group: "org.example.pqc",
        purl: "pkg:npm/fixture@1.0.0",
        licenses: [{ id: "Apache-2.0" }, { name: "Example Named" }],
        cryptoProperties: { assetType: "algorithm" },
      },
    ],
    dependencies: [{ ref: "pqcmigrate:discovery:pkg-ex050" }],
  };
}

describe("CBOM-EX-050 group/purl/licenses Wire→DTO + whitespace hygiene", () => {
  it("retains field-fidelity cycle id CBOM-EX-035", () => {
    expect(CBOM_FIELD_FIDELITY_CYCLE_ID).toBe("CBOM-EX-035");
  });

  it("maps group/purl/licenses into ingest DTO", () => {
    const ingested = ingestCbom(identityDoc());
    expect(ingested.ok).toBe(true);
    const asset = ingested.assets[0];
    expect(asset?.group).toBe("org.example.pqc");
    expect(asset?.purl).toBe("pkg:npm/fixture@1.0.0");
    expect(asset?.licenses).toEqual([
      { id: "Apache-2.0" },
      { name: "Example Named" },
    ]);
  });

  it("does not invent group/purl/licenses when omitted", () => {
    const doc = identityDoc();
    delete doc.components[0]!.group;
    delete doc.components[0]!.purl;
    delete doc.components[0]!.licenses;
    const ingested = ingestCbom(doc);
    expect(ingested.assets[0]?.group).toBeUndefined();
    expect(ingested.assets[0]?.purl).toBeUndefined();
    expect(ingested.assets[0]?.licenses).toBeUndefined();
  });

  it("omits whitespace-only group/purl on XML emit (NE-whitespace close)", () => {
    const doc = identityDoc();
    doc.components[0]!.group = "   ";
    doc.components[0]!.purl = "\t";
    const xml = serializeCbomToXml(doc);
    expect(xml).not.toMatch(/<group>/);
    expect(xml).not.toMatch(/<purl>/);
    const parsed = parseCbomFromXml(xml);
    expect(parsed.components[0]?.group).toBeUndefined();
    expect(parsed.components[0]?.purl).toBeUndefined();
  });
});
