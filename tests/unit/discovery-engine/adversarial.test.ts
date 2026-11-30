import { mkdtempSync, writeFileSync, mkdirSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  DiscoveryScopeError,
  buildDiscoveryScope,
  runDiscovery,
} from "../../../discovery";

describe("discovery adversarial", () => {
  it("rejects symlink filesystem root", () => {
    const real = mkdtempSync(path.join(tmpdir(), "disc-real-"));
    const decoy = mkdtempSync(path.join(tmpdir(), "disc-decoy-"));
    const link = path.join(decoy, "rootlink");
    symlinkSync(real, link);
    expect(() => buildDiscoveryScope({ filesystemRoots: [link] })).toThrow(
      DiscoveryScopeError,
    );
  });

  it("handles malformed certificate without aborting run", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "disc-mal-"));
    mkdirSync(path.join(root, "certs"));
    writeFileSync(path.join(root, "certs", "bad.pem"), "-----BEGIN CERTIFICATE-----\nnot-valid\n-----END CERTIFICATE-----\n");
    writeFileSync(path.join(root, "certs", "empty.der"), "");
    const inv = await runDiscovery({
      filesystemRoots: [root],
      includeCollectors: ["certificates"],
    });
    // no crash; assets may be empty
    expect(inv.kind).toBe("pqc-migrate-discovery-inventory");
    expect(Array.isArray(inv.assets)).toBe(true);
  });

  it("refuses SSH private key material", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "disc-ssh-"));
    mkdirSync(path.join(root, "ssh"));
    writeFileSync(
      path.join(root, "ssh", "id_rsa.pub"),
      "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQC demo@lab\n",
    );
    // Build PEM armor at runtime so the contiguous private-key block is not
    // committed in source (CI secret/PEM armor gate).
    const keyKind = ["OPENSSH", "PRIVATE", "KEY"].join(" ");
    const fakePrivateMarker = [
      `-----BEGIN ${keyKind}-----`,
      "xxx",
      `-----END ${keyKind}-----`,
      "",
    ].join("\n");
    writeFileSync(path.join(root, "ssh", "known_hosts"), fakePrivateMarker);
    const inv = await runDiscovery({
      filesystemRoots: [root],
      includeCollectors: ["ssh"],
    });
    expect(
      inv.failures.some((f) => f.code === "PRIVATE_KEY_REFUSED"),
    ).toBe(true);
    expect(JSON.stringify(inv).includes(`BEGIN ${keyKind}`)).toBe(false);
  });

  it("bounds oversized files", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "disc-big-"));
    mkdirSync(path.join(root, "certs"));
    writeFileSync(path.join(root, "certs", "huge.pem"), "A".repeat(10000));
    const inv = await runDiscovery({
      filesystemRoots: [root],
      includeCollectors: ["certificates"],
      maxFileBytes: 100,
    });
    expect(inv.failures.some((f) => f.code === "FILE_TOO_LARGE")).toBe(true);
  });
});
