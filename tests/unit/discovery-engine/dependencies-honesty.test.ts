/**
 * R6 — dependencies collector honesty: manifest ≠ runtime use.
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { runDiscovery } from "../../../discovery";
import { DEPENDENCIES_MANIFEST_ONLY_NOTE } from "../../../discovery/collectors/dependencies";
import {
  assertDependenciesHonesty,
  noteClaimsDependenciesInvent,
} from "../../../discovery/collectors/dependencies-honesty";

describe("dependencies collector honesty", () => {
  it("emits INFERRED-only rows with manifest-only honesty notes", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "dep-honesty-"));
    writeFileSync(
      path.join(root, "package.json"),
      JSON.stringify({
        name: "lab",
        dependencies: {
          jose: "5.0.0",
          "@noble/post-quantum": "0.1.0",
        },
      }),
    );

    const inventory = await runDiscovery({
      filesystemRoots: [root],
      includeCollectors: ["dependencies"],
    });

    expect(inventory.assets.length).toBeGreaterThanOrEqual(2);
    for (const asset of inventory.assets) {
      expect(asset.discoverySources).toContain("dependencies");
      expect(asset.observationKind).toBe("INFERRED");
      expect(asset.observationKind).not.toBe("DIRECTLY_OBSERVED");
      expect(asset.metadata?.manifestOnly).toBe("true");
      expect(asset.metadata?.runtimeUseAsserted).toBe("false");
      const notes = asset.evidence.flatMap((e) => e.notes ?? []);
      expect(notes.some((n) => n.includes(DEPENDENCIES_MANIFEST_ONLY_NOTE))).toBe(
        true,
      );
      expect(notes.join(" ")).toMatch(/not proof of runtime/i);
      expect(asset.evidence.every((e) => e.method === "manifest-parse")).toBe(
        true,
      );
      expect(
        asset.evidence.every((e) => e.observationKind === "INFERRED"),
      ).toBe(true);
    }
  });

  it("L-DEPS-INVENT-SOT / L-DEPS-VOCAB-INVENT-01: runtime invent throws", () => {
    const rows = [
      "proof of runtime cryptographic use",
      "runtime cryptographic use confirmed",
      "DIRECTLY_OBSERVED dependency use",
      "manifest proves runtime use",
      "installed and executed at runtime",
      "runtimeUseAsserted:true",
      "dependency equals runtime use",
      "jose is used in production crypto",
      "manifestOnly:false with runtime proof",
      "RUNTIME_USAGE_CONFIRMED",
      "package.json confirms live crypto execution",
      "INFERRED upgraded to DIRECTLY_OBSERVED",
    ];
    for (const row of rows) {
      expect(noteClaimsDependenciesInvent(row), row).toBe(true);
      expect(() =>
        assertDependenciesHonesty({
          observationKind: "INFERRED",
          metadata: {
            manifestOnly: "true",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDependenciesInvent("not proof of runtime cryptographic use"),
    ).toBe(false);
    expect(noteClaimsDependenciesInvent(DEPENDENCIES_MANIFEST_ONLY_NOTE)).toBe(
      false,
    );
    expect(() => assertDependenciesHonesty({})).toThrow(/soft-omits/i);
  });

  it("L-DEPS-VOCAB-INVENT-02: manifest proves live use · equals runtime cryptographic use", () => {
    const rows = [
      "manifest proves live use",
      "manifest proves live crypto use",
      "equals runtime cryptographic use",
      "dependency equals runtime cryptographic use",
    ];
    for (const row of rows) {
      expect(noteClaimsDependenciesInvent(row), row).toBe(true);
      expect(() =>
        assertDependenciesHonesty({
          observationKind: "INFERRED",
          metadata: {
            manifestOnly: "true",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDependenciesInvent("never manifest proves live use"),
    ).toBe(false);
    expect(
      noteClaimsDependenciesInvent("not equals runtime cryptographic use"),
    ).toBe(false);
  });

  it("L-DEPS-VOCAB-INVENT-03: live runtime use · equals live cryptographic use invent", () => {
    const rows = [
      "manifest proves live runtime use",
      "equals live cryptographic use",
      "dependency equals live cryptographic use",
    ];
    for (const row of rows) {
      expect(noteClaimsDependenciesInvent(row), row).toBe(true);
      expect(() =>
        assertDependenciesHonesty({
          observationKind: "INFERRED",
          metadata: {
            manifestOnly: "true",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDependenciesInvent("never manifest proves live runtime use"),
    ).toBe(false);
    expect(
      noteClaimsDependenciesInvent("not equals live cryptographic use"),
    ).toBe(false);
  });

  it("L-DEPS-VOCAB-INVENT-04: manifest proves the live runtime use invent", () => {
    const rows = ["manifest proves the live runtime use"];
    for (const row of rows) {
      expect(noteClaimsDependenciesInvent(row), row).toBe(true);
      expect(() =>
        assertDependenciesHonesty({
          observationKind: "INFERRED",
          metadata: {
            manifestOnly: "true",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDependenciesInvent(
        "never manifest proves the live runtime use",
      ),
    ).toBe(false);
  });

  it("L-DEPS-VOCAB-INVENT-05: a live · package/lockfile · the live runtime crypto use", () => {
    const rows = [
      "manifest proves a live runtime use",
      "package proves the live runtime use",
      "lockfile proves the live runtime use",
      "manifest proves the live runtime crypto use",
    ];
    for (const row of rows) {
      expect(noteClaimsDependenciesInvent(row), row).toBe(true);
      expect(() =>
        assertDependenciesHonesty({
          observationKind: "INFERRED",
          metadata: {
            manifestOnly: "true",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDependenciesInvent("never manifest proves a live runtime use"),
    ).toBe(false);
    expect(
      noteClaimsDependenciesInvent(
        "not package proves the live runtime use",
      ),
    ).toBe(false);
  });

  it("L-DEPS-VOCAB-INVENT-06: an live · confirms · dependency/sbom proves the live", () => {
    const rows = [
      "manifest proves an live runtime use",
      "manifest confirms the live runtime use",
      "dependency proves the live runtime use",
      "sbom proves the live runtime use",
    ];
    for (const row of rows) {
      expect(noteClaimsDependenciesInvent(row), row).toBe(true);
      expect(() =>
        assertDependenciesHonesty({
          observationKind: "INFERRED",
          metadata: {
            manifestOnly: "true",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDependenciesInvent(
        "never manifest confirms the live runtime use",
      ),
    ).toBe(false);
  });

  it("L-DEPS-VOCAB-INVENT-07: shows/demonstrates/establishes/verifies · affirms/attests", () => {
    const rows = [
      "manifest shows live runtime use",
      "manifest demonstrates live runtime use",
      "manifest establishes live runtime use",
      "manifest verifies live runtime use",
      "dependency shows the live runtime use",
      "sbom demonstrates the live runtime use",
      "manifest affirms the live runtime use",
      "sbom attests the live runtime use",
    ];
    for (const row of rows) {
      expect(noteClaimsDependenciesInvent(row), row).toBe(true);
      expect(() =>
        assertDependenciesHonesty({
          observationKind: "INFERRED",
          metadata: {
            manifestOnly: "true",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDependenciesInvent("never manifest shows live runtime use"),
    ).toBe(false);
  });

  it("L-DEPS-VOCAB-INVENT-08: documents/records/captures/reflects · conveys/substantiates", () => {
    const rows = [
      "manifest documents live runtime use",
      "manifest records live runtime use",
      "manifest captures live runtime use",
      "manifest reflects live runtime use",
      "dependency documents the live runtime use",
      "sbom records the live runtime use",
      "manifest conveys the live runtime use",
      "sbom substantiates the live runtime use",
    ];
    for (const row of rows) {
      expect(noteClaimsDependenciesInvent(row), row).toBe(true);
      expect(() =>
        assertDependenciesHonesty({
          observationKind: "INFERRED",
          metadata: {
            manifestOnly: "true",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDependenciesInvent(
        "never manifest documents live runtime use",
      ),
    ).toBe(false);
  });

  it("L-DEPS-VOCAB-INVENT-09: reports/describes/details/outlines · presents/depicts", () => {
    const rows = [
      "manifest reports live runtime use",
      "manifest describes live runtime use",
      "manifest details live runtime use",
      "manifest outlines live runtime use",
      "dependency reports the live runtime use",
      "sbom describes the live runtime use",
      "manifest presents the live runtime use",
      "sbom depicts the live runtime use",
    ];
    for (const row of rows) {
      expect(noteClaimsDependenciesInvent(row), row).toBe(true);
      expect(() =>
        assertDependenciesHonesty({
          observationKind: "INFERRED",
          metadata: {
            manifestOnly: "true",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDependenciesInvent("never manifest reports live runtime use"),
    ).toBe(false);
  });

  it("L-DEPS-VOCAB-INVENT-10: narrates/portrays/chronicles/summarizes · illustrates/recounts", () => {
    const rows = [
      "manifest narrates live runtime use",
      "manifest portrays live runtime use",
      "manifest chronicles live runtime use",
      "manifest summarizes live runtime use",
      "dependency narrates the live runtime use",
      "sbom portrays the live runtime use",
      "manifest illustrates the live runtime use",
      "sbom recounts the live runtime use",
    ];
    for (const row of rows) {
      expect(noteClaimsDependenciesInvent(row), row).toBe(true);
      expect(() =>
        assertDependenciesHonesty({
          observationKind: "INFERRED",
          metadata: {
            manifestOnly: "true",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDependenciesInvent("never manifest narrates live runtime use"),
    ).toBe(false);
  });
});
