/**
 * CBOM-EX-009 — XML subset oid / certificate serial+state / component version
 * round-trip locks (serialize already emitted; prior parse dropped).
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

const CBOM_EX_009 = "CBOM-EX-009" as const;

function oidCertDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000009",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_009 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:discovery:cert-ex009",
        name: "leaf.example.com",
        version: "1",
        cryptoProperties: {
          assetType: "certificate",
          oid: "2.5.4.3",
          certificateProperties: {
            serialNumber: "0a1b2c3d",
            subjectName: "CN=leaf.example.com",
            issuerName: "CN=Example CA",
            notValidBefore: "2026-01-01T00:00:00.000Z",
            notValidAfter: "2027-01-01T00:00:00.000Z",
            certificateFormat: "X.509",
            certificateFileExtension: "pem",
            certificateExtension: "crt",
            certificateState: [
              {
                state: "issued",
                name: "issued",
                description: "Certificate is issued",
              },
            ],
            relatedCryptographicAssets: [
              {
                type: "algorithm",
                ref: "pqcmigrate:alg:sha256-rsa",
              },
            ],
          },
        },
        properties: [
          {
            name: "pqcmigrate:discoveryAssetId",
            value: "cert-ex009",
          },
        ],
      },
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:discovery:svc-ex009",
        name: "tls.example.com:443",
        cryptoProperties: {
          assetType: "protocol",
          protocolProperties: {
            type: "tls",
            version: "1.3",
          },
        },
      },
    ],
    dependencies: [
      { ref: "pqcmigrate:discovery:cert-ex009" },
      { ref: "pqcmigrate:discovery:svc-ex009" },
    ],
  };
}

describe("CBOM-EX-009 XML oid + certificate field fidelity", () => {
  it("round-trips oid, serialNumber, certificateState, certificateExtension, component version", () => {
    const doc = oidCertDoc();
    const xml = serializeCbomToXml(doc);
    expect(xml).toContain("<oid>2.5.4.3</oid>");
    expect(xml).toContain("<serialNumber>0a1b2c3d</serialNumber>");
    expect(xml).toContain("<certificateState>");
    expect(xml).toContain("<certificateExtension>crt</certificateExtension>");
    expect(xml).toMatch(
      /<component[^>]*bom-ref="pqcmigrate:discovery:cert-ex009"[^>]*>[\s\S]*?<version>1<\/version>/,
    );
    expect(validateCbomXmlDocument(xml).ok).toBe(true);

    const parsed = parseCbomFromXml(xml);
    const cert = parsed.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:cert-ex009",
    );
    expect(cert?.version).toBe("1");
    expect(cert?.cryptoProperties?.oid).toBe("2.5.4.3");
    expect(cert?.cryptoProperties?.certificateProperties?.serialNumber).toBe(
      "0a1b2c3d",
    );
    expect(
      cert?.cryptoProperties?.certificateProperties?.certificateExtension,
    ).toBe("crt");
    expect(
      cert?.cryptoProperties?.certificateProperties?.certificateState,
    ).toEqual([
      {
        state: "issued",
        name: "issued",
        description: "Certificate is issued",
      },
    ]);
    expect(
      cert?.cryptoProperties?.certificateProperties
        ?.relatedCryptographicAssets?.[0]?.ref,
    ).toBe("pqcmigrate:alg:sha256-rsa");
  });

  it("does not invent oid / serialNumber / certificateState when absent", () => {
    const doc = oidCertDoc();
    const cert = doc.components[0]!;
    delete cert.version;
    delete cert.cryptoProperties!.oid;
    delete cert.cryptoProperties!.certificateProperties!.serialNumber;
    delete cert.cryptoProperties!.certificateProperties!.certificateExtension;
    delete cert.cryptoProperties!.certificateProperties!.certificateState;

    const parsed = parseCbomFromXml(serializeCbomToXml(doc));
    const out = parsed.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:cert-ex009",
    );
    expect(out?.version).toBeUndefined();
    expect(out?.cryptoProperties?.oid).toBeUndefined();
    expect(
      out?.cryptoProperties?.certificateProperties?.serialNumber,
    ).toBeUndefined();
    expect(
      out?.cryptoProperties?.certificateProperties?.certificateExtension,
    ).toBeUndefined();
    expect(
      out?.cryptoProperties?.certificateProperties?.certificateState,
    ).toBeUndefined();
  });

  it("does not confuse protocolProperties.version with component.version", () => {
    const doc = oidCertDoc();
    delete doc.components[1]!.version;
    const parsed = parseCbomFromXml(serializeCbomToXml(doc));
    const svc = parsed.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:svc-ex009",
    );
    expect(svc?.version).toBeUndefined();
    expect(svc?.cryptoProperties?.protocolProperties?.version).toBe("1.3");
  });
});
