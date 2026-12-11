/**
 * R9 — discovery plan / RI honesty HTTP API surfaces.
 */
import { describe, expect, it } from "vitest";
import { POST as planPost } from "../../src/app/api/discovery/plan/route";
import { POST as riPost } from "../../src/app/api/discovery/ri/route";

function jsonRequest(body: unknown) {
  return new Request("http://localhost/api/discovery", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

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
});
