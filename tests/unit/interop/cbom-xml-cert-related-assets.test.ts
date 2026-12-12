/**
 * CBOM-EX-036 — XML certificate relatedCryptographicAssets round-trip + no-invent.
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

const CBOM_EX_036 = "CBOM-EX-036" as const;

function certDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000036",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_036 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:discovery:cert-ex036",
        name: "lab-cert",
        cryptoProperties: {
          assetType: "certificate",
          certificateProperties: {
            subjectName: "CN=lab.ex036",
            issuerName: "CN=lab-ca",
            relatedCryptographicAssets: [
              {
                type: "algorithm",
                ref: "pqcmigrate:alg:sha256-with-rsa",
              },
            ],
          },
        },
      },
    ],
    dependencies: [{ ref: "pqcmigrate:discovery:cert-ex036" }],
  };
}

describe("CBOM-EX-036 XML cert relatedCryptographicAssets fidelity", () => {
  it("round-trips certificate relatedCryptographicAssets", () => {
    const xml = serializeCbomToXml(certDoc());
    expect(xml).toContain("relatedCryptographicAssets");
    expect(xml).toContain("pqcmigrate:alg:sha256-with-rsa");
    expect(validateCbomXmlDocument(xml).ok).toBe(true);

    const parsed = parseCbomFromXml(xml);
    const cp = parsed.components[0]?.cryptoProperties?.certificateProperties;
    expect(cp?.subjectName).toBe("CN=lab.ex036");
    expect(cp?.relatedCryptographicAssets).toEqual([
      { type: "algorithm", ref: "pqcmigrate:alg:sha256-with-rsa" },
    ]);
  });

  it("does not invent relatedCryptographicAssets when omitted", () => {
    const doc = certDoc();
    delete doc.components[0]!.cryptoProperties!.certificateProperties!
      .relatedCryptographicAssets;
    const xml = serializeCbomToXml(doc);
    const parsed = parseCbomFromXml(xml);
    const cp = parsed.components[0]?.cryptoProperties?.certificateProperties;
    // Parser may yield ∅ array; must not invent refs when wire omitted them.
    expect(cp?.relatedCryptographicAssets?.length ?? 0).toBe(0);
  });
});
