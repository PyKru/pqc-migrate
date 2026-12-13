/**
 * TRANSFORM-05 WP-CBOM-CONVERT — 1.6↔1.7 preserve locks for identity periphery
 * (group/purl/licenses/supplier/externalRef hashes). Lossless when only periphery.
 */
import { describe, expect, it } from "vitest";
import {
  CBOM_BOM_FORMAT,
  CBOM_SPEC_VERSION_1_6,
  CBOM_SPEC_VERSION_1_7,
  type CbomDocument,
} from "../../../core/interop/cbom/types";
import { convertCbomSpecVersion } from "../../../core/interop/cbom/convert";

function peripheryDoc(spec: "1.6" | "1.7"): CbomDocument {
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: spec === "1.6" ? CBOM_SPEC_VERSION_1_6 : CBOM_SPEC_VERSION_1_7,
    serialNumber: "urn:uuid:00000000-0000-4000-8000-0000000000c6",
    version: 1,
    metadata: {
      timestamp: "2026-01-01T00:00:00.000Z",
      properties: [{ name: "pqcmigrate:cycle", value: "CBOM-CONVERT-PERIPHERY" }],
    },
    components: [
      {
        type: "library",
        "bom-ref": "pqcmigrate:pkg:periphery",
        name: "periphery-fixture",
        group: "org.example",
        purl: "pkg:npm/periphery@0.1.0",
        licenses: [{ id: "MIT" }, { expression: "MIT OR Apache-2.0" }],
        supplier: { name: "Periphery Supplier", url: "https://ex.invalid" },
        cpe: "cpe:2.3:a:example:periphery:0.1.0:*:*:*:*:*:*:*",
        swid: { tagId: "periphery", name: "periphery-fixture", version: "0.1.0" },
        externalReferences: [
          {
            type: "website",
            url: "https://ex.invalid/pkg",
            hashes: [{ alg: "SHA-256", content: "aa".repeat(32) }],
            properties: [{ name: "pqcmigrate:k", value: "v" }],
          },
        ],
      },
    ],
    dependencies: [{ ref: "pqcmigrate:pkg:periphery" }],
  };
}

describe("CBOM convert identity periphery preserve", () => {
  it("preserves group/purl/licenses/supplier/hashes on 1.7→1.6→1.7", () => {
    const start = peripheryDoc("1.7");
    const to16 = convertCbomSpecVersion(start, "1.6");
    expect(to16.lossy).toBe(false);
    const c16 = to16.document.components[0]!;
    expect(c16.group).toBe("org.example");
    expect(c16.purl).toBe("pkg:npm/periphery@0.1.0");
    expect(c16.licenses).toEqual(start.components[0]!.licenses);
    expect(c16.supplier).toEqual(start.components[0]!.supplier);
    expect(c16.cpe).toBe(start.components[0]!.cpe);
    expect(c16.swid).toEqual(start.components[0]!.swid);
    expect(c16.externalReferences?.[0]?.hashes).toEqual(
      start.components[0]!.externalReferences?.[0]?.hashes,
    );

    const back = convertCbomSpecVersion(to16.document, "1.7");
    expect(back.lossy).toBe(false);
    const c17 = back.document.components[0]!;
    expect(c17.group).toBe("org.example");
    expect(c17.purl).toBe("pkg:npm/periphery@0.1.0");
    expect(c17.licenses).toEqual(start.components[0]!.licenses);
    expect(c17.supplier).toEqual(start.components[0]!.supplier);
    expect(c17.cpe).toBe(start.components[0]!.cpe);
    expect(c17.swid).toEqual(start.components[0]!.swid);
  });
});
