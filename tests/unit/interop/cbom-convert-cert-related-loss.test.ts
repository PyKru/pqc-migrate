/**
 * CBOM-EX-021 — 1.7→1.6 conversion loss locks for certificateProperties
 * certificateState + non-migratable relatedCryptographicAssets, and protocol
 * cipherSuites. Explicit loss records; never silent. Migratable related
 * (signatureAlgorithm / subjectPublicKey) project to 1.6 refs without invent.
 */
import { describe, expect, it } from "vitest";
import {
  CBOM_BOM_FORMAT,
  CBOM_SPEC_VERSION_1_7,
  type CbomDocument,
} from "../../../core/interop/cbom/types";
import { convertCbomSpecVersion } from "../../../core/interop/cbom/convert";
import { validateCbomAgainstOfficialSchema } from "../../../core/interop/cbom/schema-validate";

const CBOM_EX_021 = "CBOM-EX-021" as const;

function certProtoDoc17(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000021",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_021 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:alg:sha256-rsa-ex021",
        name: "sha256WithRSAEncryption",
        cryptoProperties: {
          assetType: "algorithm",
          algorithmProperties: {
            primitive: "signature",
            algorithmFamily: "RSA",
            parameterSetIdentifier: "RSA-2048",
          },
        },
      },
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:alg:rsa-2048-ex021",
        name: "RSA-2048",
        cryptoProperties: {
          assetType: "algorithm",
          algorithmProperties: {
            primitive: "pke",
            algorithmFamily: "RSA",
            parameterSetIdentifier: "RSA-2048",
          },
        },
      },
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:discovery:cert-ex021",
        name: "CN=ex021",
        cryptoProperties: {
          assetType: "certificate",
          certificateProperties: {
            // serialNumber is 1.7-only on wire; omit so converted 1.6 stays schema-green
            subjectName: "CN=ex021",
            issuerName: "CN=lab",
            certificateState: [{ state: "active" }],
            relatedCryptographicAssets: [
              {
                type: "signatureAlgorithm",
                ref: "pqcmigrate:alg:sha256-rsa-ex021",
              },
              {
                type: "subjectPublicKey",
                ref: "pqcmigrate:alg:rsa-2048-ex021",
              },
              {
                type: "certificate",
                ref: "pqcmigrate:discovery:other-cert-ex021",
              },
            ],
          },
        },
      },
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:discovery:proto-ex021",
        name: "TLS endpoint",
        cryptoProperties: {
          assetType: "protocol",
          protocolProperties: {
            type: "tls",
            version: "1.3",
            cipherSuites: [{ name: "TLS_AES_128_GCM_SHA256" }],
          },
        },
      },
    ],
    dependencies: [
      { ref: "pqcmigrate:alg:sha256-rsa-ex021" },
      { ref: "pqcmigrate:alg:rsa-2048-ex021" },
      {
        ref: "pqcmigrate:discovery:cert-ex021",
        dependsOn: [
          "pqcmigrate:alg:sha256-rsa-ex021",
          "pqcmigrate:alg:rsa-2048-ex021",
        ],
      },
      { ref: "pqcmigrate:discovery:proto-ex021" },
    ],
  };
}

describe("CBOM-EX-021 1.7→1.6 cert/protocol conversion losses", () => {
  it("records certificateState + exotic related + cipherSuites losses; migrates refs", () => {
    const converted = convertCbomSpecVersion(certProtoDoc17(), "1.6");
    expect(converted.toSpecVersion).toBe("1.6");
    expect(converted.lossy).toBe(true);
    expect(validateCbomAgainstOfficialSchema(converted.document).ok).toBe(true);

    const fields = converted.losses.map((l) => l.field);
    expect(fields).toContain("certificateState");
    expect(fields).toContain("cipherSuites");
    expect(
      converted.losses.some(
        (l) =>
          l.field === "relatedCryptographicAssets" &&
          l.reason.includes("certificate"),
      ),
    ).toBe(true);

    const cert = converted.document.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:cert-ex021",
    );
    const cp = cert?.cryptoProperties?.certificateProperties;
    expect(cp?.certificateState).toBeUndefined();
    expect(cp?.relatedCryptographicAssets).toBeUndefined();
    expect(cp?.signatureAlgorithmRef).toBe("pqcmigrate:alg:sha256-rsa-ex021");
    expect(cp?.subjectPublicKeyRef).toBe("pqcmigrate:alg:rsa-2048-ex021");

    const proto = converted.document.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:proto-ex021",
    );
    expect(proto?.cryptoProperties?.protocolProperties?.cipherSuites).toBeUndefined();
  });

  it("does not invent cert/protocol losses when those fields are absent", () => {
    const doc = certProtoDoc17();
    const cert = doc.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:cert-ex021",
    )!;
    cert.cryptoProperties!.certificateProperties = {
      subjectName: "CN=ex021",
      issuerName: "CN=lab",
      relatedCryptographicAssets: [
        {
          type: "signatureAlgorithm",
          ref: "pqcmigrate:alg:sha256-rsa-ex021",
        },
        {
          type: "subjectPublicKey",
          ref: "pqcmigrate:alg:rsa-2048-ex021",
        },
      ],
    };
    const proto = doc.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:proto-ex021",
    )!;
    delete proto.cryptoProperties!.protocolProperties!.cipherSuites;

    const converted = convertCbomSpecVersion(doc, "1.6");
    expect(
      converted.losses.some((l) => l.field === "certificateState"),
    ).toBe(false);
    expect(converted.losses.some((l) => l.field === "cipherSuites")).toBe(false);
    expect(
      converted.losses.some(
        (l) =>
          l.field === "relatedCryptographicAssets" &&
          l.reason.includes("certificate"),
      ),
    ).toBe(false);
    const outCert = converted.document.components.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:cert-ex021",
    );
    expect(
      outCert?.cryptoProperties?.certificateProperties?.signatureAlgorithmRef,
    ).toBe("pqcmigrate:alg:sha256-rsa-ex021");
  });
});
