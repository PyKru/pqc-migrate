/**
 * R6 — source-code collector honesty: static analysis ≠ runtime use.
 */
import { describe, expect, it } from "vitest";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { runDiscovery } from "../../../discovery";
import { SOURCE_STATIC_ONLY_NOTE } from "../../../discovery/collectors/source-code";
import {
  assertSourceCodeHonesty,
  noteClaimsSourceCodeInvent,
} from "../../../discovery/collectors/source-code-honesty";

describe("source-code collector honesty", () => {
  it("locks static-only honesty on API calls, references, comments, and strings", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "src-honesty-"));
    mkdirSync(path.join(root, "src"));
    writeFileSync(
      path.join(root, "src", "active.ts"),
      [
        'import { createSign, createHash } from "node:crypto";',
        'export const s = () => createSign("RSA-SHA256");',
        'export const h = () => createHash("sha256");',
        "const mention = \"ML-KEM-768 in a string\";",
        "// ECDSA P-256 mentioned only in a comment",
      ].join("\n"),
    );

    const inventory = await runDiscovery({
      filesystemRoots: [root],
      includeCollectors: ["source-code"],
    });

    expect(inventory.assets.length).toBeGreaterThanOrEqual(3);
    for (const asset of inventory.assets) {
      expect(asset.discoverySources).toContain("source-code");
      expect(asset.observationKind).not.toBe("DIRECTLY_OBSERVED");
      expect(asset.observationKind).not.toBe("INFERRED");
      expect(["PARSED_FROM_SOURCE", "UNKNOWN"]).toContain(asset.observationKind);
      expect(asset.metadata?.staticAnalysisOnly).toBe("true");
      expect(asset.metadata?.runtimeUseAsserted).toBe("false");
      const notes = asset.evidence.flatMap((e) => e.notes ?? []);
      expect(notes.some((n) => n.includes(SOURCE_STATIC_ONLY_NOTE))).toBe(true);
      expect(notes.join(" ")).toMatch(/not proof of runtime/i);
      expect(
        asset.evidence.every((e) => e.method === "static-partitioned-pattern"),
      ).toBe(true);
      expect(
        asset.evidence.every((e) => e.observationKind !== "DIRECTLY_OBSERVED"),
      ).toBe(true);
    }

    const comment = inventory.assets.find(
      (a) => a.detectionCategory === "COMMENT_MATCH",
    );
    const stringLit = inventory.assets.find(
      (a) => a.detectionCategory === "STRING_LITERAL_MATCH",
    );
    const apiCall = inventory.assets.find(
      (a) => a.detectionCategory === "API_CALL_DETECTED",
    );
    expect(comment?.observationKind).toBe("UNKNOWN");
    expect(stringLit?.observationKind).toBe("UNKNOWN");
    expect(apiCall?.observationKind).toBe("PARSED_FROM_SOURCE");
  });

  it("L-SOURCE-INVENT-SOT / L-SOURCE-VOCAB-INVENT-01: runtime invent throws", () => {
    const rows = [
      "proof of runtime cryptographic use",
      "runtime cryptographic use confirmed",
      "DIRECTLY_OBSERVED runtime use",
      "runtimeUseAsserted:true",
      "live execution of ML-KEM observed",
      "static analysis proves runtime use",
      "API call confirms production crypto",
      "source match equals runtime use",
      "RUNTIME_USAGE_CONFIRMED",
      "this is proof of runtime use",
      "runtime estate completeness from source",
      "observed live RSA-SHA256 execution",
    ];
    for (const row of rows) {
      expect(noteClaimsSourceCodeInvent(row), row).toBe(true);
      expect(() =>
        assertSourceCodeHonesty({
          observationKind: "PARSED_FROM_SOURCE",
          metadata: {
            staticAnalysisOnly: "true",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsSourceCodeInvent("not proof of runtime cryptographic use"),
    ).toBe(false);
    expect(noteClaimsSourceCodeInvent(SOURCE_STATIC_ONLY_NOTE)).toBe(false);
    expect(() => assertSourceCodeHonesty({})).toThrow(/soft-omits/i);
    expect(() =>
      assertSourceCodeHonesty({
        observationKind: "PARSED_FROM_SOURCE",
        metadata: {
          staticAnalysisOnly: "true",
          runtimeUseAsserted: "false",
        },
        notes: [SOURCE_STATIC_ONLY_NOTE],
      }),
    ).not.toThrow();
  });

  it("L-SOURCE-VOCAB-INVENT-02: proves runtime / runtime use confirmed invent", () => {
    const rows = [
      "proves runtime cryptographic use",
      "runtime use confirmed",
      "this proves runtime cryptographic use",
      "source proves runtime use",
      "this proves runtime use",
    ];
    for (const row of rows) {
      expect(noteClaimsSourceCodeInvent(row), row).toBe(true);
      expect(() =>
        assertSourceCodeHonesty({
          observationKind: "PARSED_FROM_SOURCE",
          metadata: {
            staticAnalysisOnly: "true",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsSourceCodeInvent("never proves runtime cryptographic use"),
    ).toBe(false);
    expect(noteClaimsSourceCodeInvent("not runtime use confirmed")).toBe(
      false,
    );
  });

  it("L-SOURCE-VOCAB-INVENT-03: proves live runtime / runtime usage confirmed invent", () => {
    const rows = [
      "proves live runtime cryptographic use",
      "runtime usage confirmed",
    ];
    for (const row of rows) {
      expect(noteClaimsSourceCodeInvent(row), row).toBe(true);
      expect(() =>
        assertSourceCodeHonesty({
          observationKind: "PARSED_FROM_SOURCE",
          metadata: {
            staticAnalysisOnly: "true",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsSourceCodeInvent("never proves live runtime cryptographic use"),
    ).toBe(false);
    expect(noteClaimsSourceCodeInvent("not runtime usage confirmed")).toBe(
      false,
    );
  });

  it("L-SOURCE-VOCAB-INVENT-04: proves live runtime crypto use invent", () => {
    const rows = ["proves live runtime crypto use"];
    for (const row of rows) {
      expect(noteClaimsSourceCodeInvent(row), row).toBe(true);
      expect(() =>
        assertSourceCodeHonesty({
          observationKind: "PARSED_FROM_SOURCE",
          metadata: {
            staticAnalysisOnly: "true",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsSourceCodeInvent("never proves live runtime crypto use"),
    ).toBe(false);
  });

  it("L-SOURCE-VOCAB-INVENT-05: proves the live · asserts/demonstrates/shows · proves live runtime use", () => {
    const rows = [
      "proves the live runtime crypto use",
      "asserts live runtime crypto use",
      "demonstrates live runtime crypto use",
      "shows live runtime crypto use",
      "proves live runtime use",
    ];
    for (const row of rows) {
      expect(noteClaimsSourceCodeInvent(row), row).toBe(true);
      expect(() =>
        assertSourceCodeHonesty({
          observationKind: "PARSED_FROM_SOURCE",
          metadata: {
            staticAnalysisOnly: "true",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsSourceCodeInvent("never proves the live runtime crypto use"),
    ).toBe(false);
    expect(noteClaimsSourceCodeInvent("not proves live runtime use")).toBe(
      false,
    );
  });

  it("L-SOURCE-VOCAB-INVENT-06: confirms/verifies/establishes · proves the/an live", () => {
    const rows = [
      "confirms live runtime crypto use",
      "verifies live runtime crypto use",
      "establishes live runtime crypto use",
      "proves the live runtime use",
      "proves an live runtime crypto use",
    ];
    for (const row of rows) {
      expect(noteClaimsSourceCodeInvent(row), row).toBe(true);
      expect(() =>
        assertSourceCodeHonesty({
          observationKind: "PARSED_FROM_SOURCE",
          metadata: {
            staticAnalysisOnly: "true",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsSourceCodeInvent("never confirms live runtime crypto use"),
    ).toBe(false);
  });

  it("L-SOURCE-VOCAB-INVENT-07: affirms/attests/certifies/indicates/reveals · evidences the/an", () => {
    const rows = [
      "affirms live runtime crypto use",
      "attests live runtime crypto use",
      "certifies live runtime crypto use",
      "indicates live runtime crypto use",
      "reveals live runtime crypto use",
      "evidences the live runtime use",
      "evidences an live runtime crypto use",
    ];
    for (const row of rows) {
      expect(noteClaimsSourceCodeInvent(row), row).toBe(true);
      expect(() =>
        assertSourceCodeHonesty({
          observationKind: "PARSED_FROM_SOURCE",
          metadata: {
            staticAnalysisOnly: "true",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsSourceCodeInvent("never affirms live runtime crypto use"),
    ).toBe(false);
  });

  it("L-SOURCE-VOCAB-INVENT-08: documents/records/captures/reflects/substantiates · conveys the/an", () => {
    const rows = [
      "documents live runtime crypto use",
      "records live runtime crypto use",
      "captures live runtime crypto use",
      "reflects live runtime crypto use",
      "substantiates live runtime crypto use",
      "conveys the live runtime use",
      "conveys an live runtime crypto use",
    ];
    for (const row of rows) {
      expect(noteClaimsSourceCodeInvent(row), row).toBe(true);
      expect(() =>
        assertSourceCodeHonesty({
          observationKind: "PARSED_FROM_SOURCE",
          metadata: {
            staticAnalysisOnly: "true",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsSourceCodeInvent("never documents live runtime crypto use"),
    ).toBe(false);
  });

  it("L-SOURCE-VOCAB-INVENT-09: reports/describes/details/outlines/depicts · presents the/an", () => {
    const rows = [
      "reports live runtime crypto use",
      "describes live runtime crypto use",
      "details live runtime crypto use",
      "outlines live runtime crypto use",
      "depicts live runtime crypto use",
      "presents the live runtime use",
      "presents an live runtime crypto use",
    ];
    for (const row of rows) {
      expect(noteClaimsSourceCodeInvent(row), row).toBe(true);
      expect(() =>
        assertSourceCodeHonesty({
          observationKind: "PARSED_FROM_SOURCE",
          metadata: {
            staticAnalysisOnly: "true",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsSourceCodeInvent("never reports live runtime crypto use"),
    ).toBe(false);
  });

  it("L-SOURCE-VOCAB-INVENT-10: narrates/portrays/chronicles/summarizes/illustrates · recounts the/an", () => {
    const rows = [
      "narrates live runtime crypto use",
      "portrays live runtime crypto use",
      "chronicles live runtime crypto use",
      "summarizes live runtime crypto use",
      "illustrates live runtime crypto use",
      "recounts the live runtime use",
      "recounts an live runtime crypto use",
    ];
    for (const row of rows) {
      expect(noteClaimsSourceCodeInvent(row), row).toBe(true);
      expect(() =>
        assertSourceCodeHonesty({
          observationKind: "PARSED_FROM_SOURCE",
          metadata: {
            staticAnalysisOnly: "true",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsSourceCodeInvent("never narrates live runtime crypto use"),
    ).toBe(false);
  });
});
