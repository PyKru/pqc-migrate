/**
 * CBOM-EX-042 — XML metadata.properties round-trip + no-invent.
 * Evidence integrity: pqcmigrate:private-keys-included (and COLLECT-05
 * provenance props) survive JSON→XML→JSON. Parse strips tools+component
 * first so nested property tags cannot contaminate root metadata.properties.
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

const CBOM_EX_042 = "CBOM-EX-042" as const;

function metaPropertiesDoc(): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-000000000042",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      tools: {
        components: [
          {
            type: "application",
            name: "pqc-migrate-discovery-engine",
            version: "0.1.0",
          },
        ],
      },
      component: {
        type: "application",
        name: "pqc-migrate-discovery-inventory",
        version: "1.0.0",
      },
      properties: [
        { name: "pqcmigrate:private-keys-included", value: "false" },
        { name: "pqcmigrate:runId", value: "run-ex042" },
        { name: "pqcmigrate:cycle", value: CBOM_EX_042 },
      ],
    },
    components: [
      {
        type: "cryptographic-asset",
        "bom-ref": "pqcmigrate:discovery:alg-ex042",
        name: "ML-KEM-768",
        cryptoProperties: {
          assetType: "algorithm",
        },
        properties: [
          { name: "pqcmigrate:source-path", value: "/lab/ex042.pem" },
        ],
      },
    ],
    dependencies: [{ ref: "pqcmigrate:discovery:alg-ex042" }],
  };
}

describe("CBOM-EX-042 XML metadata.properties fidelity", () => {
  it("round-trips metadata.properties incl. private-keys-included", () => {
    const xml = serializeCbomToXml(metaPropertiesDoc());
    expect(xml).toContain("<properties>");
    expect(xml).toContain('name="pqcmigrate:private-keys-included"');
    expect(xml).toContain(">false</property>");
    expect(xml).toContain('name="pqcmigrate:runId"');
    expect(validateCbomXmlDocument(xml).ok).toBe(true);

    const parsed = parseCbomFromXml(xml);
    expect(parsed.metadata.properties).toEqual([
      { name: "pqcmigrate:private-keys-included", value: "false" },
      { name: "pqcmigrate:runId", value: "run-ex042" },
      { name: "pqcmigrate:cycle", value: CBOM_EX_042 },
    ]);
    // EX-040/041 coexistence — tools + component still restored.
    expect(parsed.metadata.tools?.components?.[0]?.name).toBe(
      "pqc-migrate-discovery-engine",
    );
    expect(parsed.metadata.component?.name).toBe(
      "pqc-migrate-discovery-inventory",
    );
    // BOM component properties stay on the component (not lifted to metadata).
    expect(parsed.components[0]?.properties).toEqual([
      { name: "pqcmigrate:source-path", value: "/lab/ex042.pem" },
    ]);
  });

  it("does not invent metadata.properties when omitted", () => {
    const doc = metaPropertiesDoc();
    delete doc.metadata.properties;
    // Drop component properties so the only possible <properties> would be metadata.
    delete doc.components[0]!.properties;
    const xml = serializeCbomToXml(doc);
    expect(xml).not.toMatch(/<properties>/);
    const parsed = parseCbomFromXml(xml);
    expect(parsed.metadata.properties).toBeUndefined();
    expect(parsed.metadata.tools?.components?.[0]?.name).toBe(
      "pqc-migrate-discovery-engine",
    );
    expect(parsed.metadata.component?.name).toBe(
      "pqc-migrate-discovery-inventory",
    );
  });

  it("preserves private-keys-included after XML RT for ingest warnings", () => {
    const xml = serializeCbomToXml(metaPropertiesDoc());
    const parsed = parseCbomFromXml(xml);
    expect(
      parsed.metadata.properties?.some(
        (p) =>
          p.name === "pqcmigrate:private-keys-included" && p.value === "false",
      ),
    ).toBe(true);
    const ingested = ingestCbom(parsed);
    expect(ingested.ok).toBe(true);
    expect(
      ingested.warnings.some((n) => /metadata\.properties retained/i.test(n)),
    ).toBe(true);
  });
});
