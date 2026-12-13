/**
 * TRANSFORM-05 WP-DISCOVERY-08 — source-evidenced purl/license populate.
 * Manifest-only; never invent SPDX from algorithm hints.
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { runDiscovery, discoveryInventoryToCbom } from "../../../discovery";

describe("TRANSFORM-05 discovery purl/license honesty", () => {
  it("emits purl+version from dep map; license only on self-package evidence", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "t05-purl-"));
    writeFileSync(
      path.join(root, "package.json"),
      JSON.stringify({
        name: "jose",
        version: "5.2.0",
        license: "MIT",
        dependencies: {
          jsonwebtoken: "^9.0.2",
        },
      }),
    );

    const inventory = await runDiscovery({
      filesystemRoots: [root],
      includeCollectors: ["dependencies"],
    });
    const cbom = discoveryInventoryToCbom(inventory);
    const withPurl = (cbom.components ?? []).filter((c) => c.purl);
    expect(withPurl.length).toBeGreaterThanOrEqual(1);

    const jwt = withPurl.find((c) => c.purl?.includes("jsonwebtoken"));
    expect(jwt?.purl).toBe("pkg:npm/jsonwebtoken@%5E9.0.2");
    expect(jwt?.version).toBe("^9.0.2");
    // Dependency key must not inherit root license (no invent).
    expect(jwt?.licenses).toBeUndefined();

    const self = withPurl.find(
      (c) => c.purl === "pkg:npm/jose@5.2.0" || c.purl?.endsWith("/jose@5.2.0"),
    );
    expect(self?.purl).toBe("pkg:npm/jose@5.2.0");
    expect(self?.licenses).toEqual([{ id: "MIT" }]);
  });

  it("does not invent purl/licenses when packageName absent", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "t05-nopurl-"));
    writeFileSync(
      path.join(root, "package.json"),
      JSON.stringify({ name: "plain-app", dependencies: { leftpad: "1.0.0" } }),
    );
    const inventory = await runDiscovery({
      filesystemRoots: [root],
      includeCollectors: ["dependencies"],
    });
    // leftpad does not match crypto HINTS → no dependency assets / no invent.
    const cbom = discoveryInventoryToCbom(inventory);
    for (const c of cbom.components ?? []) {
      if (c.properties?.some((p) => p.value.includes("leftpad"))) {
        expect(c.purl).toBeUndefined();
        expect(c.licenses).toBeUndefined();
      }
    }
  });
});
