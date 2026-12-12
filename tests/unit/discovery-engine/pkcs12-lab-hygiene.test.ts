/**
 * CRI-ENTERPRISE-TRANSFORM-02 W4 — PKCS12 discovery-lab hygiene (secret-safe).
 *
 * Cert-bag-only fixtures under examples/discovery-lab/pkcs12 must be collected
 * without emitting private keys / passwords. Does not claim Exit 5/6 Met.
 */
import { describe, expect, it } from "vitest";
import path from "node:path";
import { readFileSync } from "node:fs";
import {
  listCollectors,
  runDiscovery,
  discoveryInventoryToCbom,
} from "../../../discovery";
import {
  CANARY_P12_KEY_DER_DO_NOT_EMIT,
  CANARY_P12_PASSWORD_DO_NOT_EMIT,
  P12_KEY_CANARY_B64,
  P12_KEY_CANARY_HEX,
} from "../../../discovery/conformance/checks";

const LAB = path.resolve("examples/discovery-lab");
const PKCS12_DIR = path.join(LAB, "pkcs12");

describe("CRI-ENTERPRISE-TRANSFORM-02 PKCS12 discovery-lab hygiene", () => {
  it("registers pkcs12 and discovers cert-bag-only lab fixtures without secrets", async () => {
    expect(listCollectors().some((c) => c.id === "pkcs12")).toBe(true);
    expect(
      readFileSync(path.join(PKCS12_DIR, "lab-rsa2048-cert-only.p12")).length,
    ).toBeGreaterThan(100);
    expect(
      readFileSync(path.join(PKCS12_DIR, "lab-ecdsa-p256-cert-only.p12")).length,
    ).toBeGreaterThan(100);

    const inventory = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["pkcs12"],
    });

    const pkcs12Assets = inventory.assets.filter((a) =>
      a.discoverySources.includes("pkcs12"),
    );
    expect(pkcs12Assets.length).toBeGreaterThanOrEqual(1);

    const blob = JSON.stringify(inventory);
    expect(blob).not.toContain(CANARY_P12_PASSWORD_DO_NOT_EMIT);
    expect(blob).not.toContain(CANARY_P12_KEY_DER_DO_NOT_EMIT);
    expect(blob).not.toContain(P12_KEY_CANARY_B64);
    expect(blob).not.toContain(P12_KEY_CANARY_HEX);
    expect(blob).not.toMatch(/-----BEGIN ([A-Z0-9]+ )?PRIVATE KEY-----/);

    const cbomJson = JSON.stringify(discoveryInventoryToCbom(inventory));
    expect(cbomJson).not.toMatch(/-----BEGIN ([A-Z0-9]+ )?PRIVATE KEY-----/);
  });
});
