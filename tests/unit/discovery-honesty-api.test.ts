/**
 * R9/R7 — discovery plan / RI / reassess honesty HTTP API surfaces.
 */
import { describe, expect, it } from "vitest";
import path from "node:path";
import { POST as planPost } from "../../src/app/api/discovery/plan/route";
import { POST as reassessPost } from "../../src/app/api/discovery/reassess/route";
import { POST as riPost } from "../../src/app/api/discovery/ri/route";
import {
  DISCOVERY_HONESTY_BANNERS,
  isPathInsideWorkspace,
  resolveWorkspacePath,
} from "../../src/lib/discovery-honesty-api";

function jsonRequest(body: unknown) {
  return new Request("http://localhost/api/discovery", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("workspace path containment (L-PATH-PREFIX)", () => {
  it("rejects sibling absolute prefixes that naive startsWith would accept", () => {
    const cwd = process.cwd();
    const sibling = `${cwd}-evil`;
    expect(sibling.startsWith(cwd)).toBe(true); // documents the hole
    expect(isPathInsideWorkspace(sibling, cwd)).toBe(false);
    const rejected = resolveWorkspacePath(sibling);
    expect(rejected.ok).toBe(false);
    if (!rejected.ok) {
      expect(rejected.error).toMatch(/inside the workspace/i);
    }
  });

  it("accepts workspace-relative lab path", () => {
    const ok = resolveWorkspacePath("examples/discovery-lab");
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(isPathInsideWorkspace(ok.root)).toBe(true);
      expect(ok.root).toBe(path.resolve("examples/discovery-lab"));
    }
  });
});

describe("discovery honesty API", () => {
  it("plan returns R1 honesty flags for discovery-lab", async () => {
    const res = await planPost(
      jsonRequest({ path: "examples/discovery-lab", posture: "baseline" }),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.apiId).toBe("CRI-DISCOVERY-HONESTY-API-01");
    expect(body.goldenPathId).toBe("CRI-DISCOVERY-PLAN-GOLDEN-PATH-01");
    expect(body.mergesDualInventory).toBe(false);
    expect(body.planningImpliesExecution).toBe(false);
    expect(body.correlatedAssetIds.length).toBeGreaterThan(0);
    expect(body.honestyBanners.join(" ")).toMatch(/Planning ≠ execution/i);
    expect(body.honestyBanners).toContain(DISCOVERY_HONESTY_BANNERS.tlsDeclared);
    expect(body.limitations.join("\n")).toMatch(/Not CONTINUOUS_INGESTION_READY/i);
  });

  it("plan fail-closes on unknown collectors", async () => {
    const res = await planPost(
      jsonRequest({
        path: "examples/discovery-lab",
        collectors: ["not-a-real-collector"],
      }),
    );
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/Unknown collectors/i);
  });

  it("plan fail-closes on empty collectors", async () => {
    const res = await planPost(
      jsonRequest({ path: "examples/discovery-lab", collectors: ",,," }),
    );
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/empty list/i);
  });

  it("plan fail-closes on path escape", async () => {
    const res = await planPost(jsonRequest({ path: "../outside" }));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/inside the workspace/i);
  });

  it("plan fail-closes on sibling absolute path prefix (L-PATH-PREFIX)", async () => {
    const res = await planPost(
      jsonRequest({ path: `${process.cwd()}-evil` }),
    );
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/inside the workspace/i);
  });

  it("ri returns R2 honesty flags without risk feed by default", async () => {
    const res = await riPost(
      jsonRequest({ path: "examples/discovery-lab", posture: "baseline" }),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.bindingId).toBe("CRI-DISCOVERY-RI-BINDING-01");
    expect(body.promotesToConfirmed).toBe(false);
    expect(body.readinessClaim).toBeNull();
    expect(body.continuousIngestionReady).toBe(false);
    expect(body.organizationalConfirmed).toBe(false);
    expect(body.riskFeedAuthorized).toBe(false);
    expect(body.assessmentWithRiFeed).toBeNull();
    expect(body.sourceTrustClass).toBe("QUARANTINED");
    expect(body.honestyBanners.join(" ")).toMatch(/Not org CONFIRMED/i);
  });

  it("ri attaches risk feed only with authorizeRiFeed YES", async () => {
    const res = await riPost(
      jsonRequest({
        path: "examples/discovery-lab",
        authorizeRiFeed: "YES",
      }),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.riskFeedAuthorized).toBe(true);
    expect(body.assessmentWithRiFeed).toBeTruthy();
  });

  it("ri fail-closes on unknown collectors", async () => {
    const res = await riPost(
      jsonRequest({
        path: "examples/discovery-lab",
        collectors: "fake-collector",
      }),
    );
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/Unknown collectors/i);
  });

  it.each(["yes", "Yes", "YEAH", " YES"])(
    "ri rejects soft authorizeRiFeed token %j (L-GATE-NEG-TEST)",
    async (token) => {
      const res = await riPost(
        jsonRequest({
          path: "examples/discovery-lab",
          authorizeRiFeed: token,
        }),
      );
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.riskFeedAuthorized).toBe(false);
      expect(body.assessmentWithRiFeed).toBeNull();
    },
  );

  it("reassess returns R7 honesty locks without READY invent", async () => {
    const res = await reassessPost(
      jsonRequest({ path: "examples/discovery-lab", posture: "baseline" }),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.apiId).toBe("CRI-DISCOVERY-HONESTY-API-01");
    expect(body.surface).toBe("discovery-reassess");
    expect(body.reassessId).toBeTruthy();
    expect(body.goldenPathId).toBe("CRI-DISCOVERY-PLAN-GOLDEN-PATH-01");
    expect(body.continuousIngestionReady).toBe(false);
    expect(body.reassessmentImpliesIngestionReady).toBe(false);
    expect(body.organizationalConfirmed).toBe(false);
    expect(body.readinessClaim).toBeNull();
    expect(body.mergesDualInventory).toBe(false);
    expect(body.planningImpliesExecution).toBe(false);
    expect(body.forbiddenReadinessToken).toBe("CONTINUOUS_INGESTION_READY");
    expect(body.includeRi).toBe(false);
    expect(body.riBindingId).toBeNull();
    expect(body.riskFeedAuthorized).toBe(false);
    expect(body.honestyBanners.join(" ")).toMatch(/Local reassessment/i);
    expect(body.honestyBanners).toContain(DISCOVERY_HONESTY_BANNERS.tlsDeclared);
    expect(body.limitations.join("\n")).toMatch(
      /Does not emit CONTINUOUS_INGESTION_READY/i,
    );
  });

  it("reassess with includeRi keeps feed unauthorized by default", async () => {
    const res = await reassessPost(
      jsonRequest({
        path: "examples/discovery-lab",
        includeRi: true,
      }),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.includeRi).toBe(true);
    expect(body.riBindingId).toBe("CRI-DISCOVERY-RI-BINDING-01");
    expect(body.riskFeedAuthorized).toBe(false);
    expect(body.continuousIngestionReady).toBe(false);
    expect(body.organizationalConfirmed).toBe(false);
  });

  it("reassess attaches RI feed only with authorizeRiFeed YES", async () => {
    const res = await reassessPost(
      jsonRequest({
        path: "examples/discovery-lab",
        includeRi: true,
        authorizeRiFeed: "YES",
      }),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.riskFeedAuthorized).toBe(true);
    expect(body.continuousIngestionReady).toBe(false);
    expect(body.reassessmentImpliesIngestionReady).toBe(false);
  });

  it("reassess fail-closes on unknown collectors", async () => {
    const res = await reassessPost(
      jsonRequest({
        path: "examples/discovery-lab",
        collectors: ["not-a-real-collector"],
      }),
    );
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/Unknown collectors/i);
  });

  it("reassess fail-closes on path escape", async () => {
    const res = await reassessPost(jsonRequest({ path: "../outside" }));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/inside the workspace/i);
  });

  it.each(["yes", "Yes", "YEAH", " YES"])(
    "reassess rejects soft authorizeRiFeed token %j (L-GATE-NEG-TEST)",
    async (token) => {
      const res = await reassessPost(
        jsonRequest({
          path: "examples/discovery-lab",
          includeRi: true,
          authorizeRiFeed: token,
        }),
      );
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.riskFeedAuthorized).toBe(false);
    },
  );
});
