/**
 * R6 — passive-network collector honesty: local telemetry ≠ live capture / runtime proof.
 */
import { describe, expect, it } from "vitest";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runDiscovery } from "../../../discovery";
import { PASSIVE_TELEMETRY_ONLY_NOTE } from "../../../discovery/collectors/passive-network/to-observations";
import {
  assertPassiveNetworkHonesty,
  noteClaimsPassiveNetworkInvent,
} from "../../../discovery/collectors/passive-network-honesty";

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

  it("L-PASSIVE-INVENT-SOT / L-PASSIVE-VOCAB-INVENT-01: live invent throws", () => {
    const rows = [
      "live capture completed",
      "liveCapture:true",
      "DIRECTLY_OBSERVED from wire",
      "complete network inventory",
      "runtime cryptographic use confirmed",
      "passive telemetry equals live capture",
      "negotiated handshake from live capture",
      "estate-complete TLS inventory",
      "runtimeUseAsserted:true",
      "decrypted session observed",
      "live packet capture proves runtime use",
      "passiveOnly:false with live capture",
    ];
    for (const row of rows) {
      expect(noteClaimsPassiveNetworkInvent(row), row).toBe(true);
      expect(() =>
        assertPassiveNetworkHonesty({
          observationKind: "PARSED_FROM_TELEMETRY",
          metadata: {
            passiveOnly: "true",
            liveCapture: "false",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(noteClaimsPassiveNetworkInvent("not live capture completed")).toBe(
      false,
    );
    expect(noteClaimsPassiveNetworkInvent(PASSIVE_TELEMETRY_ONLY_NOTE)).toBe(
      false,
    );
    expect(() => assertPassiveNetworkHonesty({})).toThrow(/soft-omits/i);
  });

  it("L-PASSIVE-VOCAB-INVENT-02: live capture done/finished · wire capture invent", () => {
    const rows = [
      "live capture done",
      "live capture finished",
      "wire capture completed",
      "passive wire capture completed",
    ];
    for (const row of rows) {
      expect(noteClaimsPassiveNetworkInvent(row), row).toBe(true);
      expect(() =>
        assertPassiveNetworkHonesty({
          observationKind: "PARSED_FROM_TELEMETRY",
          metadata: {
            passiveOnly: "true",
            liveCapture: "false",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(noteClaimsPassiveNetworkInvent("never live capture done")).toBe(
      false,
    );
    expect(
      noteClaimsPassiveNetworkInvent("not wire capture completed"),
    ).toBe(false);
  });

  it("L-PASSIVE-VOCAB-INVENT-03: live capture complete · wire capture finished invent", () => {
    const rows = [
      "live capture complete",
      "wire capture finished",
      "passive wire capture finished",
    ];
    for (const row of rows) {
      expect(noteClaimsPassiveNetworkInvent(row), row).toBe(true);
      expect(() =>
        assertPassiveNetworkHonesty({
          observationKind: "PARSED_FROM_TELEMETRY",
          metadata: {
            passiveOnly: "true",
            liveCapture: "false",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(noteClaimsPassiveNetworkInvent("never live capture complete")).toBe(
      false,
    );
    expect(
      noteClaimsPassiveNetworkInvent("not wire capture finished"),
    ).toBe(false);
  });

  it("L-PASSIVE-VOCAB-INVENT-04: live capture is complete · wire capture is finished", () => {
    const rows = [
      "live capture is complete",
      "wire capture is finished",
      "passive wire capture is finished",
    ];
    for (const row of rows) {
      expect(noteClaimsPassiveNetworkInvent(row), row).toBe(true);
      expect(() =>
        assertPassiveNetworkHonesty({
          observationKind: "PARSED_FROM_TELEMETRY",
          metadata: {
            passiveOnly: "true",
            liveCapture: "false",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsPassiveNetworkInvent("never live capture is complete"),
    ).toBe(false);
    expect(
      noteClaimsPassiveNetworkInvent("not wire capture is finished"),
    ).toBe(false);
  });

  it("L-PASSIVE-VOCAB-INVENT-05: remains/got/shall be complete · remains/got finished", () => {
    const rows = [
      "live capture remains complete",
      "live capture got complete",
      "live capture shall be complete",
      "wire capture remains finished",
      "wire capture got finished",
      "passive wire capture remains finished",
    ];
    for (const row of rows) {
      expect(noteClaimsPassiveNetworkInvent(row), row).toBe(true);
      expect(() =>
        assertPassiveNetworkHonesty({
          observationKind: "PARSED_FROM_TELEMETRY",
          metadata: {
            passiveOnly: "true",
            liveCapture: "false",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsPassiveNetworkInvent("never live capture remains complete"),
    ).toBe(false);
    expect(
      noteClaimsPassiveNetworkInvent("not wire capture got finished"),
    ).toBe(false);
  });

  it("L-PASSIVE-VOCAB-INVENT-06: stays/becomes/must be complete · stays/becomes finished", () => {
    const rows = [
      "live capture stays complete",
      "live capture becomes complete",
      "live capture must be complete",
      "wire capture stays finished",
      "wire capture becomes finished",
      "passive wire capture stays finished",
    ];
    for (const row of rows) {
      expect(noteClaimsPassiveNetworkInvent(row), row).toBe(true);
      expect(() =>
        assertPassiveNetworkHonesty({
          observationKind: "PARSED_FROM_TELEMETRY",
          metadata: {
            passiveOnly: "true",
            liveCapture: "false",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsPassiveNetworkInvent("never live capture stays complete"),
    ).toBe(false);
    expect(
      noteClaimsPassiveNetworkInvent("not wire capture becomes finished"),
    ).toBe(false);
  });

  it("L-PASSIVE-VOCAB-INVENT-07: will remain/proves/turns into/already is · must be finished", () => {
    const rows = [
      "live capture will remain complete",
      "live capture proves complete",
      "live capture turns into complete",
      "live capture already is complete",
      "wire capture will remain finished",
      "wire capture proves finished",
      "wire capture turns into finished",
      "passive wire capture must be finished",
    ];
    for (const row of rows) {
      expect(noteClaimsPassiveNetworkInvent(row), row).toBe(true);
      expect(() =>
        assertPassiveNetworkHonesty({
          observationKind: "PARSED_FROM_TELEMETRY",
          metadata: {
            passiveOnly: "true",
            liveCapture: "false",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsPassiveNetworkInvent(
        "never live capture will remain complete",
      ),
    ).toBe(false);
    expect(
      noteClaimsPassiveNetworkInvent("not wire capture proves finished"),
    ).toBe(false);
  });

  it("L-PASSIVE-VOCAB-INVENT-08: ends up/proves to be/will stay/is sure to be complete|finished", () => {
    const rows = [
      "live capture ends up complete",
      "live capture proves to be complete",
      "live capture will stay complete",
      "live capture is sure to be complete",
      "wire capture ends up finished",
      "wire capture proves to be finished",
      "wire capture will stay finished",
      "passive wire capture is sure to be finished",
    ];
    for (const row of rows) {
      expect(noteClaimsPassiveNetworkInvent(row), row).toBe(true);
      expect(() =>
        assertPassiveNetworkHonesty({
          observationKind: "PARSED_FROM_TELEMETRY",
          metadata: {
            passiveOnly: "true",
            liveCapture: "false",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsPassiveNetworkInvent(
        "never live capture will stay complete",
      ),
    ).toBe(false);
    expect(
      noteClaimsPassiveNetworkInvent(
        "not wire capture proves to be finished",
      ),
    ).toBe(false);
  });

  it("L-PASSIVE-VOCAB-INVENT-09: comes out/turns out/finishes as/shall stay complete|finished", () => {
    const rows = [
      "live capture comes out complete",
      "live capture turns out complete",
      "live capture finishes as complete",
      "live capture shall stay complete",
      "wire capture comes out finished",
      "wire capture turns out finished",
      "wire capture finishes as finished",
      "passive wire capture shall stay finished",
    ];
    for (const row of rows) {
      expect(noteClaimsPassiveNetworkInvent(row), row).toBe(true);
      expect(() =>
        assertPassiveNetworkHonesty({
          observationKind: "PARSED_FROM_TELEMETRY",
          metadata: {
            passiveOnly: "true",
            liveCapture: "false",
            runtimeUseAsserted: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsPassiveNetworkInvent(
        "never live capture shall stay complete",
      ),
    ).toBe(false);
    expect(
      noteClaimsPassiveNetworkInvent(
        "not wire capture turns out finished",
      ),
    ).toBe(false);
  });
});
