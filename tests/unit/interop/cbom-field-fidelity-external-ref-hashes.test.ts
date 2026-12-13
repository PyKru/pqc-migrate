/**
 * CBOM-EX-049 — externalRef hashes/properties Wire→DTO fidelity (no invent).
 * Field-fidelity cycle id remains CBOM-EX-035.
 */
import { describe, expect, it } from "vitest";
import {
  CBOM_BOM_FORMAT,
  CBOM_SPEC_VERSION_1_7,
  type CbomDocument,
} from "../../../core/interop/cbom/types";
import { ingestCbom } from "../../../core/interop/cbom/ingest";
import { CBOM_FIELD_FIDELITY_CYCLE_ID } from "../../../capabilities/discovery/cbom-field-fidelity";

const CBOM_EX_049 = "CBOM-EX-049" as const;

function hashesDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000049",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: CBOM_EX_049 }],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:discovery:svc-ex049",
        name: "TLS",
        cryptoProperties: {
          assetType: "protocol",
          protocolProperties: { type: "tls", version: "1.3" },
        },
        externalReferences: [
          {
            type: "other",
            url: "tls://svc.ex049.example:443",
            hashes: [
              {
                alg: "SHA-256",
                content:
                  "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
              },
            ],
            properties: [
              { name: "pqcmigrate:evidence-kind", value: "endpoint-probe" },
            ],
          },
        ],
      },
    ],
    dependencies: [{ ref: "pqcmigrate:discovery:svc-ex049" }],
  };
}

describe("CBOM-EX-049 externalRef hashes Wire→DTO fidelity", () => {
  it("retains field-fidelity cycle id CBOM-EX-035", () => {
    expect(CBOM_FIELD_FIDELITY_CYCLE_ID).toBe("CBOM-EX-035");
  });

  it("maps first externalRef hashes/properties into DTO", () => {
    const ingested = ingestCbom(hashesDoc());
    expect(ingested.ok).toBe(true);
    const asset = ingested.assets[0];
    expect(asset?.externalReferenceHashes).toEqual([
      {
        alg: "SHA-256",
        content:
          "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
      },
    ]);
    expect(asset?.externalReferenceProperties).toEqual([
      { name: "pqcmigrate:evidence-kind", value: "endpoint-probe" },
    ]);
    expect(asset?.evidenceReference).toBe("tls://svc.ex049.example:443");
  });

  it("does not invent hashes/properties when omitted", () => {
    const doc = hashesDoc();
    doc.components[0]!.externalReferences = [
      { type: "other", url: "tls://svc.ex049.example:443" },
    ];
    const ingested = ingestCbom(doc);
    expect(ingested.assets[0]?.externalReferenceHashes).toBeUndefined();
    expect(ingested.assets[0]?.externalReferenceProperties).toBeUndefined();
  });
});
