/**
 * R6 — passive-network collector honesty: local telemetry ≠ live capture / runtime proof.
 */
import { describe, expect, it } from "vitest";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runDiscovery } from "../../../discovery";
import { PASSIVE_TELEMETRY_ONLY_NOTE } from "../../../discovery/collectors/passive-network/to-observations";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const LAB_PASSIVE = path.join(ROOT, "examples/discovery-lab/passive-telemetry");

describe("passive-network collector honesty", () => {
  it("locks passive-only honesty on telemetry-derived assets", async () => {
    const inventory = await runDiscovery({
      filesystemRoots: [],
      passiveTelemetryRoots: [LAB_PASSIVE],
      includeCollectors: ["passive-network"],
    });

    const passiveAssets = inventory.assets.filter((a) =>
      a.discoverySources.some((s) => s.startsWith("passive-network")),
    );
    expect(passiveAssets.length).toBeGreaterThanOrEqual(1);

    for (const asset of passiveAssets) {
      expect(asset.observationKind).toBe("PARSED_FROM_TELEMETRY");
      expect(asset.observationKind).not.toBe("DIRECTLY_OBSERVED");
      expect(asset.metadata?.passiveOnly).toBe("true");
      expect(asset.metadata?.liveCapture).toBe("false");
      expect(asset.metadata?.runtimeUseAsserted).toBe("false");
      const notes = asset.evidence.flatMap((e) => e.notes ?? []);
      expect(notes.some((n) => n.includes(PASSIVE_TELEMETRY_ONLY_NOTE))).toBe(
        true,
      );
      expect(notes.join(" ")).toMatch(/not live capture/i);
      expect(
        asset.evidence.every((e) => e.observationKind === "PARSED_FROM_TELEMETRY"),
      ).toBe(true);
      expect(
        asset.evidence.every((e) => e.observationKind !== "DIRECTLY_OBSERVED"),
      ).toBe(true);
    }
  });
});
