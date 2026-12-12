/**
 * CRI-R10-CUSTODY-ASSERT-HYGIENE-01 — CLI probe honesty locks (L-CLI-PROBE).
 */
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import path from "node:path";

const REPO = path.resolve(".");
const TSX = path.join(REPO, "node_modules/.bin/tsx");
const CLI = path.join(REPO, "cli/pqc-migrate.ts");

function runCli(args: string[]): {
  status: number | null;
  stdout: string;
  stderr: string;
} {
  const proc = spawnSync(TSX, [CLI, ...args, "--format", "json"], {
    cwd: REPO,
    encoding: "utf8",
    timeout: 90_000,
  });
  return {
    status: proc.status,
    stdout: String(proc.stdout ?? ""),
    stderr: String(proc.stderr ?? ""),
  };
}

describe("custody CLI honesty (L-CLI-PROBE)", () => {
  it("hsm probe surfaces SoftHSM honesty banners without hardware invent", () => {
    const proc = runCli(["hsm", "probe"]);
    expect(proc.status, proc.stderr || proc.stdout).toBe(0);
    const payload = JSON.parse(proc.stdout) as {
      honestyId: string;
      honestyBanners: string[];
      capabilityMatrix: { hardwareBacked: boolean };
    };
    expect(payload.honestyId).toBe("CRI-SOFTHSM-HONESTY-01");
    expect(payload.capabilityMatrix.hardwareBacked).toBe(false);
    expect(payload.honestyBanners.join("\n")).toMatch(/software PKCS#11 fixture/i);
    expect(payload.honestyBanners.join("\n")).not.toMatch(/\bis hardware\b/i);
  });

  it("custody status surfaces sealed honesty locks", () => {
    const proc = runCli(["custody", "status"]);
    expect(proc.status, proc.stderr || proc.stdout).toBe(0);
    const payload = JSON.parse(proc.stdout) as {
      honestyId: string;
      honestyBanners: string[];
      sealedHsm: { hardwareBacked: boolean; live: boolean };
      localSealedKms: { live: boolean; liveServiceVerified: boolean };
      softHsm: { hardwareBacked: boolean };
      cloudKms: { liveServiceVerified: boolean; gatePromoted: boolean };
      fipsPosture: { wholeProductFips1403Claimed: boolean };
    };
    expect(payload.honestyId).toBe("CRI-SEALED-CUSTODY-HONESTY-01");
    expect(payload.sealedHsm.hardwareBacked).toBe(false);
    expect(payload.sealedHsm.live).toBe(false);
    expect(payload.localSealedKms.live).toBe(false);
    expect(payload.localSealedKms.liveServiceVerified).toBe(false);
    expect(payload.softHsm.hardwareBacked).toBe(false);
    expect(payload.cloudKms.liveServiceVerified).toBe(false);
    expect(payload.cloudKms.gatePromoted).toBe(false);
    expect(payload.fipsPosture.wholeProductFips1403Claimed).toBe(false);
    expect(payload.honestyBanners.join("\n")).toMatch(/hsm-sealed|local-sealed/i);
  });

  it("kms status surfaces cloud-kms honesty banners without LIVE invent", () => {
    const proc = runCli(["kms", "status"]);
    expect(proc.status, proc.stderr || proc.stdout).toBe(0);
    const payload = JSON.parse(proc.stdout) as {
      honestyId: string;
      honestyBanners: string[];
      cloudKms: {
        live: boolean;
        liveServiceVerified: boolean;
        gatePromoted: boolean;
        wholeProductFips1403Claimed: boolean;
      };
    };
    expect(payload.honestyId).toBe("CRI-CLOUD-KMS-HONESTY-01");
    expect(payload.cloudKms.live).toBe(false);
    expect(payload.cloudKms.liveServiceVerified).toBe(false);
    expect(payload.cloudKms.gatePromoted).toBe(false);
    expect(payload.cloudKms.wholeProductFips1403Claimed).toBe(false);
    expect(payload.honestyBanners.join("\n")).toMatch(/cloud-kms-mock/i);
    expect(payload.honestyBanners.join("\n")).toMatch(/not LIVE-SERVICE-VERIFIED/i);
  });
});
