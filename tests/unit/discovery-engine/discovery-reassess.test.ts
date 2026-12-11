/**
 * CRI-DISCOVERY-REASSESS-01 — R7 local reassessment honesty.
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  runDiscovery,
  reassessDiscoveryInventory,
  assertDiscoveryReassessHonesty,
  CONTINUOUS_INGESTION_READY_FORBIDDEN,
  CRI_DISCOVERY_REASSESS_ID,
} from "../../../discovery";

const LAB = path.resolve("examples/discovery-lab");

describe("discovery reassess (R7)", () => {
  it("runs local plan reassessment without READY invent", async () => {
    const inventory = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: [
        "certificates",
        "jwks",
        "ssh",
        "tls-config",
        "source-code",
      ],
    });
    const result = reassessDiscoveryInventory(inventory, {
      rootPath: LAB,
      riskPosture: "baseline",
    });
    expect(result.reassessId).toBe(CRI_DISCOVERY_REASSESS_ID);
    expect(result.continuousIngestionReady).toBe(false);
    expect(result.reassessmentImpliesIngestionReady).toBe(false);
    expect(result.readinessClaim).toBeNull();
    expect(result.organizationalConfirmed).toBe(false);
    expect(result.forbiddenReadinessToken).toBe(
      CONTINUOUS_INGESTION_READY_FORBIDDEN,
    );
    expect(result.riBinding).toBeNull();
    expect(result.planWaveCount).toBeGreaterThan(0);
    expect(result.honestyBanners.join("\n")).toMatch(/Not continuous ingestion/i);
    expect(() => assertDiscoveryReassessHonesty(result)).not.toThrow();
    expect(JSON.stringify(result)).not.toMatch(
      /"continuousIngestionReady":true/,
    );
  });

  it("optional RI path stays honesty-locked", async () => {
    const inventory = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: [
        "certificates",
        "jwks",
        "source-code",
        "ssh",
        "tls-config",
      ],
    });
    const storeRoot = mkdtempSync(path.join(tmpdir(), "reassess-ri-"));
    const result = reassessDiscoveryInventory(inventory, {
      rootPath: LAB,
      riskPosture: "baseline",
      includeRi: true,
      repoRoot: path.resolve("."),
      storeRoot,
    });
    expect(result.riBinding?.bindingId).toBe("CRI-DISCOVERY-RI-BINDING-01");
    expect(result.riBinding?.continuousIngestionReady).toBe(false);
    expect(result.riBinding?.riskFeedAuthorized).toBe(false);
    expect(result.continuousIngestionReady).toBe(false);
  });
});
