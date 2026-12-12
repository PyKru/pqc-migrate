/**
 * CBOM-EX-024 — XML subset algorithmProperties primitive / algorithmFamily /
 * ellipticCurve / deprecated curve round-trip locks (serialize+parse already
 * emit/restore; EX-013 fixtures included family/primitive but never asserted
 * family/curve). No invent when absent.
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

const CBOM_EX_024 = "CBOM-EX-024" as const;

function algoFamilyCurveDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000024",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_024 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:alg:ecdh-p256-ex024",
        name: "ECDH-P-256",
        cryptoProperties: {
          assetType: "algorithm",
          algorithmProperties: {
            primitive: "key-agree",
            algorithmFamily: "ECDH",
            parameterSetIdentifier: "P-256",
            ellipticCurve: "secg/secp256r1",
            curve: "P-256",
          },
        },
      },
    ],
    dependencies: [{ ref: "pqcmigrate:alg:ecdh-p256-ex024" }],
  };
}

describe("CBOM-EX-024 XML algorithmFamily / ellipticCurve / primitive locks", () => {
  it("round-trips primitive, algorithmFamily, ellipticCurve, and curve", () => {
    const doc = algoFamilyCurveDoc();
    const xml = serializeCbomToXml(doc);
    expect(xml).toContain("<primitive>key-agree</primitive>");
    expect(xml).toContain("<algorithmFamily>ECDH</algorithmFamily>");
    expect(xml).toContain("<ellipticCurve>secg/secp256r1</ellipticCurve>");
    expect(xml).toContain("<curve>P-256</curve>");
    expect(validateCbomXmlDocument(xml).ok).toBe(true);

    const parsed = parseCbomFromXml(xml);
    const ap = parsed.components[0]?.cryptoProperties?.algorithmProperties;
    expect(ap?.primitive).toBe("key-agree");
    expect(ap?.algorithmFamily).toBe("ECDH");
    expect(ap?.ellipticCurve).toBe("secg/secp256r1");
    expect(ap?.curve).toBe("P-256");
    expect(ap?.parameterSetIdentifier).toBe("P-256");
  });

  it("does not invent primitive/family/curve fields when absent", () => {
    const doc = algoFamilyCurveDoc();
    const ap = doc.components[0]!.cryptoProperties!.algorithmProperties!;
    delete ap.primitive;
    delete ap.algorithmFamily;
    delete ap.ellipticCurve;
    delete ap.curve;
    delete ap.parameterSetIdentifier;

    const xml = serializeCbomToXml(doc);
    expect(xml).not.toContain("<primitive>");
    expect(xml).not.toContain("<algorithmFamily>");
    expect(xml).not.toContain("<ellipticCurve>");
    expect(xml).not.toContain("<curve>");
    expect(xml).not.toContain("<parameterSetIdentifier>");

    const out = parseCbomFromXml(xml).components[0]?.cryptoProperties
      ?.algorithmProperties;
    expect(out?.primitive).toBeUndefined();
    expect(out?.algorithmFamily).toBeUndefined();
    expect(out?.ellipticCurve).toBeUndefined();
    expect(out?.curve).toBeUndefined();
    expect(out?.parameterSetIdentifier).toBeUndefined();
  });
});
