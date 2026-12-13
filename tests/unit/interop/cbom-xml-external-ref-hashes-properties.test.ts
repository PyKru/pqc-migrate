/**
 * CBOM-EX-045 — XML externalReferences hashes + properties RT + no-invent.
 * Complements CBOM-EX-038 (type/url/comment). Field-fidelity cycle stays
 * CBOM-EX-035. Never invent hashes/properties when omitted.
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

const CBOM_EX_045 = "CBOM-EX-045" as const;

function refsWithHashesPropsDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000045",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_045 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:discovery:svc-ex045",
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
            url: "tls://svc.ex045.example:443",
            comment: "discovered endpoint",
            hashes: [
              {
                alg: "SHA-256",
                content:
                  "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
              },
            ],
            properties: [
              { name: "pqcmigrate:evidence-kind", value: "endpoint-probe" },
            ],
          },
        ],
      },
    ],
    dependencies: [{ ref: "pqcmigrate:discovery:svc-ex045" }],
  };
}

describe("CBOM-EX-045 XML externalReferences hashes/properties fidelity", () => {
  it("round-trips hashes and properties on externalReferences", () => {
    const xml = serializeCbomToXml(refsWithHashesPropsDoc());
    expect(xml).toContain("<externalReferences>");
    expect(xml).toContain('<hash alg="SHA-256">');
    expect(xml).toContain(
      "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    );
    expect(xml).toContain('name="pqcmigrate:evidence-kind"');
    expect(xml).toContain(">endpoint-probe</property>");
    expect(validateCbomXmlDocument(xml).ok).toBe(true);

    const parsed = parseCbomFromXml(xml);
    expect(parsed.components[0]?.externalReferences).toEqual([
      {
        type: "other",
        url: "tls://svc.ex045.example:443",
        comment: "discovered endpoint",
        hashes: [
          {
            alg: "SHA-256",
            content:
              "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
          },
        ],
        properties: [
          { name: "pqcmigrate:evidence-kind", value: "endpoint-probe" },
        ],
      },
    ]);
  });

  it("does not invent hashes/properties when omitted (EX-038 subset retained)", () => {
    const doc = refsWithHashesPropsDoc();
    doc.components[0]!.externalReferences = [
      {
        type: "other",
        url: "tls://svc.ex045.example:443",
        comment: "discovered endpoint",
      },
    ];
    const xml = serializeCbomToXml(doc);
    expect(xml).toContain("<externalReferences>");
    expect(xml).not.toMatch(/<hashes>/);
    expect(xml).not.toMatch(/pqcmigrate:evidence-kind/);
    const parsed = parseCbomFromXml(xml);
    expect(parsed.components[0]?.externalReferences?.[0]?.hashes).toBeUndefined();
    expect(
      parsed.components[0]?.externalReferences?.[0]?.properties,
    ).toBeUndefined();
    expect(parsed.components[0]?.externalReferences?.[0]?.url).toBe(
      "tls://svc.ex045.example:443",
    );
  });

  it("does not invent externalReferences when omitted", () => {
    const doc = refsWithHashesPropsDoc();
    delete doc.components[0]!.externalReferences;
    const xml = serializeCbomToXml(doc);
    expect(xml).not.toMatch(/<externalReferences>/);
    const parsed = parseCbomFromXml(xml);
    expect(parsed.components[0]?.externalReferences).toBeUndefined();
  });

  it("preserves ingest evidenceReference from url after hashes/properties XML RT", () => {
    const xml = serializeCbomToXml(refsWithHashesPropsDoc());
    const parsed = parseCbomFromXml(xml);
    const ingested = ingestCbom(parsed);
    expect(ingested.ok).toBe(true);
    const asset = ingested.assets.find(
      (a) => a.bomRef === "pqcmigrate:discovery:svc-ex045",
    );
    expect(asset?.evidenceReference).toBe("tls://svc.ex045.example:443");
  });
});
