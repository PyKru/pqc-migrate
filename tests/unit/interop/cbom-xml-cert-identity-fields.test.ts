/**
 * CBOM-EX-022 — XML subset certificate identity + validity + format/fileExtension
 * round-trip locks (serialize+parse already emit/restore; EX-009 fixture included
 * them but never asserted). No invent when absent.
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

const CBOM_EX_022 = "CBOM-EX-022" as const;

function certIdentityDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000022",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_022 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:discovery:cert-ex022",
        name: "leaf.ex022.example",
        cryptoProperties: {
          assetType: "certificate",
          certificateProperties: {
            subjectName: "CN=leaf.ex022.example",
            issuerName: "CN=Example CA",
            notValidBefore: "2026-01-01T00:00:00.000Z",
            notValidAfter: "2027-01-01T00:00:00.000Z",
            certificateFormat: "X.509",
            certificateFileExtension: "pem",
          },
        },
      },
    ],
    dependencies: [{ ref: "pqcmigrate:discovery:cert-ex022" }],
  };
}

describe("CBOM-EX-022 XML certificate identity + validity + format fields", () => {
  it("round-trips subjectName/issuerName/notValid*/format/fileExtension", () => {
    const doc = certIdentityDoc();
    const xml = serializeCbomToXml(doc);
    expect(xml).toContain("<subjectName>CN=leaf.ex022.example</subjectName>");
    expect(xml).toContain("<issuerName>CN=Example CA</issuerName>");
    expect(xml).toContain(
      "<notValidBefore>2026-01-01T00:00:00.000Z</notValidBefore>",
    );
    expect(xml).toContain(
      "<notValidAfter>2027-01-01T00:00:00.000Z</notValidAfter>",
    );
    expect(xml).toContain("<certificateFormat>X.509</certificateFormat>");
    expect(xml).toContain(
      "<certificateFileExtension>pem</certificateFileExtension>",
    );
    expect(validateCbomXmlDocument(xml).ok).toBe(true);

    const parsed = parseCbomFromXml(xml);
    const cert = parsed.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:cert-ex022",
    );
    const cp = cert?.cryptoProperties?.certificateProperties;
    expect(cp?.subjectName).toBe("CN=leaf.ex022.example");
    expect(cp?.issuerName).toBe("CN=Example CA");
    expect(cp?.notValidBefore).toBe("2026-01-01T00:00:00.000Z");
    expect(cp?.notValidAfter).toBe("2027-01-01T00:00:00.000Z");
    expect(cp?.certificateFormat).toBe("X.509");
    expect(cp?.certificateFileExtension).toBe("pem");
  });

  it("does not invent identity/validity/format fields when absent", () => {
    const doc = certIdentityDoc();
    const cp = doc.components[0]!.cryptoProperties!.certificateProperties!;
    delete cp.subjectName;
    delete cp.issuerName;
    delete cp.notValidBefore;
    delete cp.notValidAfter;
    delete cp.certificateFormat;
    delete cp.certificateFileExtension;

    const xml = serializeCbomToXml(doc);
    expect(xml).not.toContain("<subjectName>");
    expect(xml).not.toContain("<issuerName>");
    expect(xml).not.toContain("<notValidBefore>");
    expect(xml).not.toContain("<notValidAfter>");
    expect(xml).not.toContain("<certificateFormat>");
    expect(xml).not.toContain("<certificateFileExtension>");

    const parsed = parseCbomFromXml(xml);
    const out = parsed.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:cert-ex022",
    )?.cryptoProperties?.certificateProperties;
    expect(out?.subjectName).toBeUndefined();
    expect(out?.issuerName).toBeUndefined();
    expect(out?.notValidBefore).toBeUndefined();
    expect(out?.notValidAfter).toBeUndefined();
    expect(out?.certificateFormat).toBeUndefined();
    expect(out?.certificateFileExtension).toBeUndefined();
  });
});
