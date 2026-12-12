/**
 * CBOM-EX-033 — 1.6→1.7 deprecated-ref / extension / cryptoRefArray migrations.
 * Lossless happy-paths + no invent when fields absent; unknown specVersion loss.
 */
import { describe, expect, it } from "vitest";
import {
  CBOM_BOM_FORMAT,
  CBOM_SPEC_VERSION_1_6,
  CBOM_SPEC_VERSION_1_7,
  type CbomDocument,
} from "../../../core/interop/cbom/types";
import { convertCbomSpecVersion } from "../../../core/interop/cbom/convert";
import { validateCbomAgainstOfficialSchema } from "../../../core/interop/cbom/schema-validate";

const CBOM_EX_033 = "CBOM-EX-033" as const;

function base16(overrides: Partial<CbomDocument> = {}): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_6,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000033",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_033 }],
    },
    components: [],
    dependencies: [],
    ...overrides,
  };
}

describe("CBOM-EX-033 1.6→1.7 deprecated-ref migrations", () => {
  it("migrates cert signatureAlgorithmRef/subjectPublicKeyRef + extension", () => {
    const doc = base16({
      components: [
        {
          type: "cryptographic-asset",
          "bom-ref": "pqcmigrate:discovery:cert-ex033",
          name: "leaf",
          cryptoProperties: {
            assetType: "certificate",
            certificateProperties: {
              subjectName: "CN=ex033",
              signatureAlgorithmRef: "pqcmigrate:alg:sha256-rsa",
              subjectPublicKeyRef: "pqcmigrate:alg:rsa-2048",
              certificateExtension: "pem",
            },
          },
        },
      ],
      dependencies: [{ ref: "pqcmigrate:discovery:cert-ex033" }],
    });
    const converted = convertCbomSpecVersion(doc, "1.7");
    expect(validateCbomAgainstOfficialSchema(converted.document).ok).toBe(true);
    const cp =
      converted.document.components[0]?.cryptoProperties?.certificateProperties;
    expect(cp?.signatureAlgorithmRef).toBeUndefined();
    expect(cp?.subjectPublicKeyRef).toBeUndefined();
    expect(cp?.certificateExtension).toBeUndefined();
    expect(cp?.certificateFileExtension).toBe("pem");
    expect(
      (cp?.relatedCryptographicAssets ?? []).map((r) => r.type).sort(),
    ).toEqual(["signatureAlgorithm", "subjectPublicKey"].sort());
    expect(
      (cp?.relatedCryptographicAssets ?? []).some(
        (r) =>
          r.type === "signatureAlgorithm" &&
          r.ref === "pqcmigrate:alg:sha256-rsa",
      ),
    ).toBe(true);
    expect(
      (cp?.relatedCryptographicAssets ?? []).some(
        (r) =>
          r.type === "subjectPublicKey" &&
          r.ref === "pqcmigrate:alg:rsa-2048",
      ),
    ).toBe(true);
  });

  it("migrates protocol cryptoRefArray to relatedCryptographicAssets", () => {
    const doc = base16({
      components: [
        {
          type: "cryptographic-asset",
          "bom-ref": "pqcmigrate:discovery:svc-ex033",
          name: "TLS",
          cryptoProperties: {
            assetType: "protocol",
            protocolProperties: {
              type: "tls",
              version: "1.3",
              cryptoRefArray: ["pqcmigrate:alg:aes-128-gcm"],
            },
          },
        },
      ],
      dependencies: [{ ref: "pqcmigrate:discovery:svc-ex033" }],
    });
    const converted = convertCbomSpecVersion(doc, "1.7");
    expect(validateCbomAgainstOfficialSchema(converted.document).ok).toBe(true);
    const pp =
      converted.document.components[0]?.cryptoProperties?.protocolProperties;
    expect(pp?.cryptoRefArray).toBeUndefined();
    expect(pp?.relatedCryptographicAssets?.some(
      (r) => r.ref === "pqcmigrate:alg:aes-128-gcm",
    )).toBe(true);
  });

  it("does not invent losses when 1.6 fields are already absent", () => {
    const doc = base16({
      components: [
        {
          type: "cryptographic-asset",
          "bom-ref": "pqcmigrate:discovery:cert-empty-ex033",
          name: "empty-cert",
          cryptoProperties: {
            assetType: "certificate",
            certificateProperties: {
              subjectName: "CN=empty",
            },
          },
        },
      ],
      dependencies: [{ ref: "pqcmigrate:discovery:cert-empty-ex033" }],
    });
    const converted = convertCbomSpecVersion(doc, "1.7");
    expect(converted.lossy).toBe(false);
    expect(converted.losses).toEqual([]);
  });

  it("records loss for unknown source specVersion", () => {
    const doc = base16({
      specVersion: "1.5" as typeof CBOM_SPEC_VERSION_1_6,
      components: [
        {
          type: "cryptographic-asset",
          "bom-ref": "pqcmigrate:alg:unknown-sv",
          name: "AES",
          cryptoProperties: {
            assetType: "algorithm",
            algorithmProperties: { primitive: "block-cipher" },
          },
        },
      ],
      dependencies: [{ ref: "pqcmigrate:alg:unknown-sv" }],
    });
    const converted = convertCbomSpecVersion(doc, CBOM_SPEC_VERSION_1_7);
    expect(converted.lossy).toBe(true);
    expect(
      converted.losses.some(
        (l) =>
          l.field === "specVersion" &&
          l.reason.includes("1.5") &&
          l.reason.includes("best-effort"),
      ),
    ).toBe(true);
  });

  it("same-version convert remains non-lossy for clean 1.7 docs", () => {
    const doc: CbomDocument = {
      bomFormat: CBOM_BOM_FORMAT,
      specVersion: CBOM_SPEC_VERSION_1_7,
      serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000133",
      version: 1,
      metadata: { timestamp: "2026-01-01T00:00:00.000Z" },
      components: [
        {
          type: "cryptographic-asset",
          "bom-ref": "pqcmigrate:alg:aes",
          name: "AES-128",
          cryptoProperties: {
            assetType: "algorithm",
            algorithmProperties: { primitive: "block-cipher" },
          },
        },
      ],
      dependencies: [{ ref: "pqcmigrate:alg:aes" }],
    };
    const converted = convertCbomSpecVersion(doc, "1.7");
    expect(converted.lossy).toBe(false);
    expect(converted.losses).toEqual([]);
  });
});
