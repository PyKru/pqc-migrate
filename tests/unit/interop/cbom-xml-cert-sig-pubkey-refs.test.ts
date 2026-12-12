/**
 * CBOM-EX-027 — XML subset certificate signatureAlgorithmRef +
 * subjectPublicKeyRef round-trip locks (serialize+parse already emit/restore;
 * EX-009/EX-022 fixtures never asserted these refs). No invent when absent.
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

const CBOM_EX_027 = "CBOM-EX-027" as const;

function certSigPubkeyDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000027",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_027 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:alg:sha256-rsa-ex027",
        name: "SHA256withRSA",
        cryptoProperties: {
          assetType: "algorithm",
          algorithmProperties: {
            primitive: "sig",
            algorithmFamily: "RSA",
            parameterSetIdentifier: "RSA-2048",
          },
        },
      },
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:related:pubkey-ex027",
        name: "leaf-public-key",
        cryptoProperties: {
          assetType: "related-crypto-material",
          relatedCryptoMaterialProperties: {
            type: "public-key",
            id: "leaf-pubkey-ex027",
            algorithmRef: "pqcmigrate:alg:sha256-rsa-ex027",
          },
        },
      },
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:discovery:cert-ex027",
        name: "leaf.ex027.example",
        cryptoProperties: {
          assetType: "certificate",
          certificateProperties: {
            subjectName: "CN=leaf.ex027.example",
            issuerName: "CN=Example CA",
            signatureAlgorithmRef: "pqcmigrate:alg:sha256-rsa-ex027",
            subjectPublicKeyRef: "pqcmigrate:related:pubkey-ex027",
          },
        },
      },
    ],
    dependencies: [
      { ref: "pqcmigrate:alg:sha256-rsa-ex027" },
      { ref: "pqcmigrate:related:pubkey-ex027" },
      {
        ref: "pqcmigrate:discovery:cert-ex027",
        dependsOn: [
          "pqcmigrate:alg:sha256-rsa-ex027",
          "pqcmigrate:related:pubkey-ex027",
        ],
      },
    ],
  };
}

describe("CBOM-EX-027 XML certificate signatureAlgorithmRef + subjectPublicKeyRef", () => {
  it("round-trips signatureAlgorithmRef and subjectPublicKeyRef", () => {
    const doc = certSigPubkeyDoc();
    const xml = serializeCbomToXml(doc);
    expect(xml).toContain(
      "<signatureAlgorithmRef>pqcmigrate:alg:sha256-rsa-ex027</signatureAlgorithmRef>",
    );
    expect(xml).toContain(
      "<subjectPublicKeyRef>pqcmigrate:related:pubkey-ex027</subjectPublicKeyRef>",
    );
    expect(validateCbomXmlDocument(xml).ok).toBe(true);

    const parsed = parseCbomFromXml(xml);
    const cert = parsed.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:cert-ex027",
    );
    const cp = cert?.cryptoProperties?.certificateProperties;
    expect(cp?.signatureAlgorithmRef).toBe("pqcmigrate:alg:sha256-rsa-ex027");
    expect(cp?.subjectPublicKeyRef).toBe("pqcmigrate:related:pubkey-ex027");
  });

  it("does not invent signatureAlgorithmRef/subjectPublicKeyRef when absent", () => {
    const doc = certSigPubkeyDoc();
    const cp = doc.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:cert-ex027",
    )!.cryptoProperties!.certificateProperties!;
    delete cp.signatureAlgorithmRef;
    delete cp.subjectPublicKeyRef;

    const xml = serializeCbomToXml(doc);
    expect(xml).not.toContain("<signatureAlgorithmRef>");
    expect(xml).not.toContain("<subjectPublicKeyRef>");

    const parsed = parseCbomFromXml(xml);
    const out = parsed.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:cert-ex027",
    )?.cryptoProperties?.certificateProperties;
    expect(out?.signatureAlgorithmRef).toBeUndefined();
    expect(out?.subjectPublicKeyRef).toBeUndefined();
  });
});
