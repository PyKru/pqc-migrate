/**
 * CRI-OPENSSL-CLI-PROBE-01 — CLI probe honesty locks (L-OPENSSL-CLI-PROBE).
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
    env: {
      ...process.env,
      // Ensure default (no PQ-exec invent) for honesty locks.
      PQC_OPENSSL_PQ_EXEC: "",
    },
  });
  return {
    status: proc.status,
    stdout: String(proc.stdout ?? ""),
    stderr: String(proc.stderr ?? ""),
  };
}

describe("openssl CLI honesty (L-OPENSSL-CLI-PROBE)", () => {
  it("openssl probe surfaces top-level honesty without PQ/FIPS invent", () => {
    const proc = runCli(["openssl", "probe"]);
    expect(proc.status, proc.stderr || proc.stdout).toBe(0);
    const payload = JSON.parse(proc.stdout) as {
      honestyId: string;
      honestyBanners: string[];
      probe: {
        honestyId: string;
        pqcBackend: string;
        fips1403ModuleValidated: boolean;
        oqsDetectionChangesDispatch: boolean;
        honestyBanners: string[];
      };
    };
    expect(payload.honestyId).toBe("CRI-OPENSSL-HONESTY-01");
    expect(payload.probe.honestyId).toBe("CRI-OPENSSL-HONESTY-01");
    expect(payload.probe.pqcBackend).toBe("noble-post-quantum");
    expect(payload.probe.fips1403ModuleValidated).toBe(false);
    expect(payload.probe.oqsDetectionChangesDispatch).toBe(false);
    const banners = payload.honestyBanners.join("\n");
    expect(banners).toMatch(/classical probe/i);
    expect(banners).toMatch(/detection ≠ execution/i);
    expect(banners).toMatch(/not FIPS 140-3 validated/i);
    expect(banners).toMatch(/PQC_OPENSSL_PQ_EXEC/i);
    expect(banners).not.toMatch(/\bexecutedThroughOpenSsl\s*[:=]\s*true\b/i);
    expect(banners).not.toMatch(/\bfips1403ModuleValidated\s*[:=]\s*true\b/i);
    expect(proc.stderr).toMatch(/\[honesty\].*classical probe/i);
  });

  it("openssl probe stderr banners match honesty note identity", () => {
    const proc = runCli(["openssl", "probe"]);
    expect(proc.status, proc.stderr || proc.stdout).toBe(0);
    const payload = JSON.parse(proc.stdout) as { honestyBanners: string[] };
    for (const banner of payload.honestyBanners) {
      expect(proc.stderr).toContain(`[honesty] ${banner}`);
    }
  });
});
