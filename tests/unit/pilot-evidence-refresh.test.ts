import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(__dirname, "../..");

describe("Enterprise pilot evidence refresh (v0.1.0)", () => {
  it("pilot-acceptance-snapshot includes elevated posture and destination fields", () => {
    const snapPath = path.join(
      root,
      "docs/evidence/pilot-acceptance-snapshot.json",
    );
    expect(existsSync(snapPath)).toBe(true);
    const snap = JSON.parse(readFileSync(snapPath, "utf8")) as {
      productVersion: string;
      primaryPosture: string;
      comparison: {
        baselineOrgScore: number;
        primaryOrgScore: number;
        purePqEndState: string;
      };
      elevatedOrEmergency: {
        riskPosture: string;
        historicalPlaybook: { title: string };
        custody: { softHsm: { hardwareBacked: boolean } };
        sequencingWaves: Array<{ id?: string }>;
      };
    };
    expect(snap.productVersion).toBe("0.1.0");
    expect(snap.primaryPosture).toBe("elevated");
    expect(snap.comparison.primaryOrgScore).toBeGreaterThanOrEqual(
      snap.comparison.baselineOrgScore,
    );
    expect(snap.comparison.purePqEndState).toMatch(/ML-KEM-768/);
    expect(snap.elevatedOrEmergency.riskPosture).toBe("elevated");
    expect(snap.elevatedOrEmergency.historicalPlaybook.title).toMatch(
      /Break glass/i,
    );
    expect(snap.elevatedOrEmergency.custody.softHsm.hardwareBacked).toBe(false);
    expect(snap.elevatedOrEmergency.sequencingWaves).toHaveLength(4);
    expect(snap.elevatedOrEmergency.sequencingWaves.map((w) => w.id)).toEqual([
      "A",
      "B",
      "C",
      "D",
    ]);
  });

  it("enterprise-estate-latest and cloud-kms-mock evidence stay honest", () => {
    const estate = JSON.parse(
      readFileSync(
        path.join(root, "docs/evidence/enterprise-estate-latest.json"),
        "utf8",
      ),
    ) as {
      productVersion: string;
      riskPosture: string;
      purePqEndState: string;
      custodyHardwareBacked: boolean;
      sequencingWaves: number;
    };
    expect(estate.productVersion).toBe("0.1.0");
    expect(estate.riskPosture).toBe("elevated");
    expect(estate.purePqEndState).toMatch(/transition-only/);
    expect(estate.custodyHardwareBacked).toBe(false);
    expect(estate.sequencingWaves).toBe(4);

    const cloud = JSON.parse(
      readFileSync(
        path.join(root, "docs/evidence/cloud-kms-mock-latest.json"),
        "utf8",
      ),
    ) as {
      live: boolean;
      describeLive: boolean;
      custodyTrack: { promotionTarget: string; hardwareCloudRelease: string };
      honesty: string;
    };
    expect(cloud.live).toBe(false);
    expect(cloud.describeLive).toBe(false);
    expect(cloud.custodyTrack.promotionTarget).toBe("0.2.0-cloud");
    expect(cloud.custodyTrack.hardwareCloudRelease).toBe("adapter-ready");
    expect(cloud.honesty).toMatch(/mock only/i);
  });

  it("acceptance and invite docs stay on 0.1.0 without break claims", () => {
    const accept = readFileSync(
      path.join(root, "docs/pilot/enterprise-pilot-acceptance.md"),
      "utf8",
    );
    const invite = readFileSync(
      path.join(root, "docs/pilot/design-partner-invite.md"),
      "utf8",
    );
    expect(accept).toContain("0.1.0");
    expect(accept).toContain("elevated");
    expect(accept).toMatch(/does \*\*not\*\* claim RSA-2048 is classically broken today/i);
    expect(invite).toContain("one");
    expect(invite).toContain("cloud-kms-mock");
    expect(invite.toLowerCase()).not.toMatch(/\bis rsa-2048 (classically )?broken\b/);
  });
});
