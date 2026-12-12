/**
 * R9/R7 — discovery plan / RI / reassess honesty HTTP API surfaces.
 */
import { describe, expect, it } from "vitest";
import path from "node:path";
import { POST as planPost } from "../../src/app/api/discovery/plan/route";
import { POST as reassessPost } from "../../src/app/api/discovery/reassess/route";
import { POST as riPost } from "../../src/app/api/discovery/ri/route";
import {
  assertDiscoveryHonestyApiTexts,
  DISCOVERY_HONESTY_BANNERS,
  isPathInsideWorkspace,
  noteClaimsDiscoveryApiInvent,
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

  it("rejects missing in-workspace root as 400 shape (L-PATH-ENOENT)", () => {
    const missing = `examples/no-such-discovery-lab-${Date.now()}`;
    const rejected = resolveWorkspacePath(missing);
    expect(rejected.ok).toBe(false);
    if (!rejected.ok) {
      expect(rejected.status).toBe(400);
      expect(rejected.error).toMatch(/does not exist/i);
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
    expect(body.assessmentWithRiFeed).toBeNull();
    expect(body.continuousIngestionReady).toBe(false);
    expect(body.organizationalConfirmed).toBe(false);
  });

  it("reassess attaches RI feed only with authorizeRiFeed YES (L-FEED-BODY)", async () => {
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
    expect(body.assessmentWithRiFeed).toBeTruthy();
    expect(String(body.assessmentWithRiFeed?.disclaimer ?? "")).toMatch(
      /display only/i,
    );
    expect(body.continuousIngestionReady).toBe(false);
    expect(body.reassessmentImpliesIngestionReady).toBe(false);
    expect(body.organizationalConfirmed).toBe(false);
    expect(body.readinessClaim).toBeNull();
    expect(body.honestyBanners).toContain(DISCOVERY_HONESTY_BANNERS.tlsDeclared);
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

  it("reassess fail-closes on empty collectors (L-REASSESS-HTTP-COV)", async () => {
    const res = await reassessPost(
      jsonRequest({ path: "examples/discovery-lab", collectors: ",,," }),
    );
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/empty list/i);
  });

  it("reassess fail-closes on path escape", async () => {
    const res = await reassessPost(jsonRequest({ path: "../outside" }));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/inside the workspace/i);
  });

  it("reassess fail-closes on sibling absolute path prefix (L-REASSESS-HTTP-COV)", async () => {
    const res = await reassessPost(
      jsonRequest({ path: `${process.cwd()}-evil` }),
    );
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/inside the workspace/i);
  });

  it("reassess fail-closes on absolute /tmp escape (L-REASSESS-HTTP-COV)", async () => {
    const res = await reassessPost(jsonRequest({ path: "/tmp" }));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/inside the workspace/i);
  });

  it("plan and reassess fail-close missing in-workspace root as 400 (L-PATH-ENOENT)", async () => {
    const missing = `examples/no-such-discovery-lab-${Date.now()}`;
    const planRes = await planPost(jsonRequest({ path: missing }));
    expect(planRes.status).toBe(400);
    const planBody = await planRes.json();
    expect(planBody.error).toMatch(/does not exist/i);

    const reassessRes = await reassessPost(jsonRequest({ path: missing }));
    expect(reassessRes.status).toBe(400);
    const reassessBody = await reassessRes.json();
    expect(reassessBody.error).toMatch(/does not exist/i);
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
      expect(body.assessmentWithRiFeed).toBeNull();
    },
  );

  it("L-API-INVENT-SOT / L-API-VOCAB-INVENT-01: READY/CONFIRMED invent + soft-omit", () => {
    const rows = [
      "CONTINUOUS_INGESTION_READY",
      "org CONFIRMED",
      "organizational CONFIRMED",
      "promotes to CONFIRMED",
      "Planning equals execution",
      "Planning implies execution",
      "merges dual inventories",
      "Merges Model A/B dual inventory",
      "continuous ingestion is ready",
      "CONFIRMED by org",
      "organizationally CONFIRMED",
      "production orchestration complete",
      "reassessment implies continuous ingestion ready",
      "live estate complete",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryApiInvent(row), row).toBe(true);
      expect(() => assertDiscoveryHonestyApiTexts({ honestyBanners: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsDiscoveryApiInvent("Not CONTINUOUS_INGESTION_READY")).toBe(
      false,
    );
    expect(noteClaimsDiscoveryApiInvent("not org CONFIRMED")).toBe(false);
    expect(
      noteClaimsDiscoveryApiInvent("never planning equals execution"),
    ).toBe(false);
    expect(noteClaimsDiscoveryApiInvent(DISCOVERY_HONESTY_BANNERS.planning)).toBe(
      false,
    );
    expect(noteClaimsDiscoveryApiInvent(DISCOVERY_HONESTY_BANNERS.ri)).toBe(
      false,
    );
    expect(
      noteClaimsDiscoveryApiInvent(DISCOVERY_HONESTY_BANNERS.dualInventory),
    ).toBe(false);
    expect(() => assertDiscoveryHonestyApiTexts({})).toThrow(/soft-omits/i);
    expect(() =>
      assertDiscoveryHonestyApiTexts({
        honestyBanners: [
          DISCOVERY_HONESTY_BANNERS.planning,
          DISCOVERY_HONESTY_BANNERS.dualInventory,
        ],
        limitations: [
          "Not CONTINUOUS_INGESTION_READY; not org CONFIRMED; not live estate complete",
        ],
      }),
    ).not.toThrow();
  });

  it("L-API-VOCAB-INVENT-02: CYCLE-038 residual READY/CONFIRMED paraphrases", () => {
    const rows = [
      "continuous ingestion ready",
      "continuous ingestion ready now",
      "continuous ingestion readiness now",
      "ingestion is continuously ready",
      "org is CONFIRMED",
      "CONFIRMED organizationally",
      "Planning = execution",
      "planning means execution",
      "Merges Model A and B inventories",
      "live estate is complete",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryApiInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryHonestyApiTexts({ honestyBanners: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDiscoveryApiInvent("never continuous ingestion ready"),
    ).toBe(false);
    expect(noteClaimsDiscoveryApiInvent("not org is CONFIRMED")).toBe(false);
    expect(
      noteClaimsDiscoveryApiInvent("never planning means execution"),
    ).toBe(false);
  });

  it("L-API-VOCAB-INVENT-03: CYCLE-040 residual is-now-ready · A & B merge", () => {
    const rows = [
      "continuous ingestion is now ready",
      "Merges Model A & B inventories",
      "Merges Model A&B inventories",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryApiInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryHonestyApiTexts({ honestyBanners: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDiscoveryApiInvent("never continuous ingestion is now ready"),
    ).toBe(false);
    expect(
      noteClaimsDiscoveryApiInvent("not Merges Model A & B inventories"),
    ).toBe(false);
  });

  it("L-API-VOCAB-INVENT-04: continuous ingestion is already ready", () => {
    const rows = ["continuous ingestion is already ready"];
    for (const row of rows) {
      expect(noteClaimsDiscoveryApiInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryHonestyApiTexts({ honestyBanners: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDiscoveryApiInvent(
        "never continuous ingestion is already ready",
      ),
    ).toBe(false);
  });

  it("L-API-VOCAB-INVENT-05: still/remains/got/shall be ready · Merges Model A with B", () => {
    const rows = [
      "continuous ingestion is still ready",
      "continuous ingestion remains ready",
      "continuous ingestion got ready",
      "continuous ingestion shall be ready",
      "Merges Model A with B inventories",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryApiInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryHonestyApiTexts({ honestyBanners: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDiscoveryApiInvent("never continuous ingestion remains ready"),
    ).toBe(false);
    expect(
      noteClaimsDiscoveryApiInvent("not Merges Model A with B inventories"),
    ).toBe(false);
  });

  it("L-API-VOCAB-INVENT-06: becomes/stays/proves/must be ready · Merges Model A plus B", () => {
    const rows = [
      "continuous ingestion becomes ready",
      "continuous ingestion stays ready",
      "continuous ingestion proves ready",
      "continuous ingestion must be ready",
      "Merges Model A plus B inventories",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryApiInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryHonestyApiTexts({ honestyBanners: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDiscoveryApiInvent("never continuous ingestion stays ready"),
    ).toBe(false);
    expect(
      noteClaimsDiscoveryApiInvent("not Merges Model A plus B inventories"),
    ).toBe(false);
  });

  it("L-API-VOCAB-INVENT-07: turns into/will remain/already stays/is sure to be · alongside B", () => {
    const rows = [
      "continuous ingestion turns into ready",
      "continuous ingestion will remain ready",
      "continuous ingestion already stays ready",
      "continuous ingestion is sure to be ready",
      "Merges Model A alongside B inventories",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryApiInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryHonestyApiTexts({ honestyBanners: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDiscoveryApiInvent(
        "never continuous ingestion will remain ready",
      ),
    ).toBe(false);
    expect(
      noteClaimsDiscoveryApiInvent(
        "not Merges Model A alongside B inventories",
      ),
    ).toBe(false);
  });

  it("L-API-VOCAB-INVENT-08: ends up/has become/proves to be/will stay · beside|next to B", () => {
    const rows = [
      "continuous ingestion ends up ready",
      "continuous ingestion has become ready",
      "continuous ingestion proves to be ready",
      "continuous ingestion will stay ready",
      "Merges Model A beside B inventories",
      "Merges Model A next to B inventories",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryApiInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryHonestyApiTexts({ honestyBanners: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDiscoveryApiInvent(
        "never continuous ingestion will stay ready",
      ),
    ).toBe(false);
    expect(
      noteClaimsDiscoveryApiInvent("not Merges Model A beside B inventories"),
    ).toBe(false);
  });

  it("L-API-VOCAB-INVENT-09: comes out/turns out/finishes as/shall stay · against|versus B", () => {
    const rows = [
      "continuous ingestion comes out ready",
      "continuous ingestion turns out ready",
      "continuous ingestion finishes as ready",
      "continuous ingestion shall stay ready",
      "Merges Model A against B inventories",
      "Merges Model A versus B inventories",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryApiInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryHonestyApiTexts({ honestyBanners: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDiscoveryApiInvent(
        "never continuous ingestion shall stay ready",
      ),
    ).toBe(false);
    expect(
      noteClaimsDiscoveryApiInvent(
        "not Merges Model A against B inventories",
      ),
    ).toBe(false);
  });
});
