/**
 * CRI-DISCOVERY-REASSESS-01 — CLI `discovery reassess` operator surface.
 */
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import path from "node:path";

const REPO = path.resolve(".");
const LAB = path.resolve("examples/discovery-lab");
const TSX = path.join(REPO, "node_modules/.bin/tsx");
const CLI = path.join(REPO, "cli/pqc-migrate.ts");

function runReassess(extraArgs: string[]) {
  const proc = spawnSync(TSX, [CLI, "discovery", "reassess", ...extraArgs], {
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

describe("discovery reassess CLI", () => {
  it("emits local reassessment payload with READY forbidden", () => {
    const proc = runReassess([
      "--path",
      LAB,
      "--posture",
      "baseline",
      "--format",
      "json",
    ]);
    expect(proc.status, proc.stderr || proc.stdout).toBe(0);
    const payload = JSON.parse(proc.stdout) as {
      reassessId: string;
      continuousIngestionReady: boolean;
      reassessmentImpliesIngestionReady: boolean;
      readinessClaim: string | null;
      forbiddenReadinessToken: string;
      limitations: string[];
      honestyBanners: string[];
    };
    expect(payload.reassessId).toBe("CRI-DISCOVERY-REASSESS-01");
    expect(payload.continuousIngestionReady).toBe(false);
    expect(payload.reassessmentImpliesIngestionReady).toBe(false);
    expect(payload.readinessClaim).toBeNull();
    expect(payload.forbiddenReadinessToken).toBe("CONTINUOUS_INGESTION_READY");
    expect(payload.limitations.join("\n")).toMatch(
      /Does not emit CONTINUOUS_INGESTION_READY/i,
    );
    expect(payload.honestyBanners.join("\n")).toMatch(/Not continuous ingestion/i);
  });

  it("fail-closes on unknown --collectors", () => {
    const proc = runReassess([
      "--path",
      LAB,
      "--collectors",
      "not-a-real-collector",
      "--format",
      "json",
    ]);
    expect(proc.status).toBe(2);
    expect(proc.stderr).toMatch(/Unknown --collectors/i);
    expect(proc.stdout.trim()).toBe("");
  });

  it("keeps RI feed unauthorized with --include-ri by default (L-FEED-BODY)", () => {
    const proc = runReassess([
      "--path",
      LAB,
      "--include-ri",
      "--format",
      "json",
    ]);
    expect(proc.status, proc.stderr || proc.stdout).toBe(0);
    const payload = JSON.parse(proc.stdout) as {
      includeRi: boolean;
      riBindingId: string | null;
      riskFeedAuthorized: boolean;
      assessmentWithRiFeed: unknown;
      continuousIngestionReady: boolean;
      reassessmentImpliesIngestionReady: boolean;
      readinessClaim: string | null;
      organizationalConfirmed: boolean;
    };
    expect(payload.includeRi).toBe(true);
    expect(payload.riBindingId).toBe("CRI-DISCOVERY-RI-BINDING-01");
    expect(payload.riskFeedAuthorized).toBe(false);
    expect(payload.assessmentWithRiFeed).toBeNull();
    expect(payload.continuousIngestionReady).toBe(false);
    expect(payload.reassessmentImpliesIngestionReady).toBe(false);
    expect(payload.readinessClaim).toBeNull();
    expect(payload.organizationalConfirmed).toBe(false);
  });

  it("attaches RI feed only with --authorize-ri-feed YES (L-CLI-FEED-SUITE-GAP)", () => {
    const proc = runReassess([
      "--path",
      LAB,
      "--include-ri",
      "--authorize-ri-feed",
      "YES",
      "--format",
      "json",
    ]);
    expect(proc.status, proc.stderr || proc.stdout).toBe(0);
    const payload = JSON.parse(proc.stdout) as {
      includeRi: boolean;
      riskFeedAuthorized: boolean;
      assessmentWithRiFeed: { disclaimer?: string } | null;
      continuousIngestionReady: boolean;
      reassessmentImpliesIngestionReady: boolean;
      readinessClaim: string | null;
      organizationalConfirmed: boolean;
    };
    expect(payload.includeRi).toBe(true);
    expect(payload.riskFeedAuthorized).toBe(true);
    expect(payload.assessmentWithRiFeed).toBeTruthy();
    expect(payload.assessmentWithRiFeed!.disclaimer).toMatch(
      /do not declare production vulnerabilities/i,
    );
    expect(payload.continuousIngestionReady).toBe(false);
    expect(payload.reassessmentImpliesIngestionReady).toBe(false);
    expect(payload.readinessClaim).toBeNull();
    expect(payload.organizationalConfirmed).toBe(false);
  });

  it.each(["yes", "Yes", "YEAH", " YES"])(
    "rejects soft --authorize-ri-feed token %j (L-FEED-BODY)",
    (token) => {
      const proc = runReassess([
        "--path",
        LAB,
        "--include-ri",
        "--authorize-ri-feed",
        token,
        "--format",
        "json",
      ]);
      expect(proc.status, proc.stderr || proc.stdout).toBe(0);
      const payload = JSON.parse(proc.stdout) as {
        riskFeedAuthorized: boolean;
        assessmentWithRiFeed: unknown;
        continuousIngestionReady: boolean;
      };
      expect(payload.riskFeedAuthorized).toBe(false);
      expect(payload.assessmentWithRiFeed).toBeNull();
      expect(payload.continuousIngestionReady).toBe(false);
    },
  );
});
