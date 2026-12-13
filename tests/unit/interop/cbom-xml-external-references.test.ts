/**
 * CBOM-EX-038 — XML component externalReferences round-trip + no-invent.
 * Preserves ingest evidenceReference fallback from externalReferences[0].url
 * after JSON→XML→JSON (prior subset silently dropped refs).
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

const CBOM_EX_038 = "CBOM-EX-038" as const;

function refsDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000038",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_038 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:discovery:svc-ex038",
        name: "TLS",
        cryptoProperties: {
          assetType: "protocol",
          protocolProperties: {
            type: "tls",
            version: "1.3",
          },
        },
        externalReferences: [
          {
            type: "other",
            url: "tls://svc.ex038.example:443",
            comment: "discovered endpoint",
          },
        ],
      },
    ],
    dependencies: [{ ref: "pqcmigrate:discovery:svc-ex038" }],
  };
}

describe("CBOM-EX-038 XML component externalReferences fidelity", () => {
  it("round-trips component externalReferences type/url/comment", () => {
    const xml = serializeCbomToXml(refsDoc());
    expect(xml).toContain("<externalReferences>");
    expect(xml).toContain('<reference type="other">');
    expect(xml).toContain("<url>tls://svc.ex038.example:443</url>");
    expect(xml).toContain("<comment>discovered endpoint</comment>");
    expect(validateCbomXmlDocument(xml).ok).toBe(true);

    const parsed = parseCbomFromXml(xml);
    expect(parsed.components[0]?.externalReferences).toEqual([
      {
        type: "other",
        url: "tls://svc.ex038.example:443",
        comment: "discovered endpoint",
      },
    ]);
  });

  it("does not invent externalReferences when omitted", () => {
    const doc = refsDoc();
    delete doc.components[0]!.externalReferences;
    const xml = serializeCbomToXml(doc);
    expect(xml).not.toMatch(/<externalReferences>/);
    const parsed = parseCbomFromXml(xml);
    expect(parsed.components[0]?.externalReferences).toBeUndefined();
  });

  it("preserves ingest evidenceReference from externalReferences after XML RT", () => {
    const xml = serializeCbomToXml(refsDoc());
    const parsed = parseCbomFromXml(xml);
    const ingested = ingestCbom(parsed);
    expect(ingested.ok).toBe(true);
    const asset = ingested.assets.find(
      (a) => a.bomRef === "pqcmigrate:discovery:svc-ex038",
    );
    expect(asset?.evidenceReference).toBe("tls://svc.ex038.example:443");
  });
});
