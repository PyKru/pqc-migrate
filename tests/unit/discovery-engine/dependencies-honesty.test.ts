/**
 * R6 — dependencies collector honesty: manifest ≠ runtime use.
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { runDiscovery } from "../../../discovery";
import { DEPENDENCIES_MANIFEST_ONLY_NOTE } from "../../../discovery/collectors/dependencies";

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
});
