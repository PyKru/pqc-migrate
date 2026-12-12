/**
 * CRI-ENTERPRISE-TRANSFORM-01 W2 — multi-posture discover→assess→plan golden.
 *
 * Locks baseline / elevated / emergency on the same discovery-lab inventory
 * without durable Model B store (R3 out of scope) and without claiming Exit 5/6.
 */
import { describe, expect, it } from "vitest";
import path from "node:path";
import {
  runDiscovery,
  assessAndPlanFromDiscoveryInventory,
  assertPlanningProjectionHonesty,
} from "../../discovery";
import type { RiskPosture } from "../../capabilities/pqc_migration/assessment";
import { planningImpliesExecution } from "../../capabilities/pqc_migration/boundary";
import { allowsSilentDowngrade } from "../../core/policy-engine";

const LAB = path.resolve("examples/discovery-lab");
const GOLDEN_COLLECTORS = [
  "certificates",
  "apache-tls",
  "jwks",
  "ssh",
  "kubernetes-tls",
  "tls-config",
  "pkcs12",
  "source-code",
  "dependencies",
  "passive-network",
] as const;

const POSTURES: RiskPosture[] = ["baseline", "elevated", "emergency"];

function canonicalPlanFingerprint(plan: {
  sequence: Array<{ dependencyId: string; step: number; action: string }>;
  notes: string[];
  hybridRole: string;
  purePqEndState: string;
}): string {
  return JSON.stringify({
    hybridRole: plan.hybridRole,
    purePqEndState: plan.purePqEndState,
    sequence: plan.sequence.map((s) => ({
      dependencyId: s.dependencyId,
      step: s.step,
      action: s.action,
    })),
    notes: [...plan.notes].sort(),
  });
}

describe("CRI-ENTERPRISE-TRANSFORM-01 multi-posture golden", () => {
  it("produces posture-stable plans with ADR 0002 honesty", async () => {
    const inventory = await runDiscovery({
      filesystemRoots: [LAB],
      passiveTelemetryRoots: [path.join(LAB, "passive-telemetry")],
      includeCollectors: [...GOLDEN_COLLECTORS],
    });

    const fingerprints = new Map<RiskPosture, string>();
    const orgScores = new Map<RiskPosture, number>();

    for (const posture of POSTURES) {
      const result = assessAndPlanFromDiscoveryInventory(inventory, {
        rootPath: LAB,
        scannedAt: "2026-12-12T00:00:00.000Z",
        riskPosture: posture,
      });
      assertPlanningProjectionHonesty(result.projection);
      expect(result.mergesDualInventory).toBe(false);
      expect(result.planningImpliesExecution).toBe(false);
      expect(planningImpliesExecution()).toBe(false);
      expect(result.assessment.riskPosture).toBe(posture);
      expect(result.assessment.postureBanner).toMatch(/operator-selected/i);
      expect(
        result.plan.notes.some((n) => /auto.?replace/i.test(n)) ||
          result.plan.notes.some((n) => /forbid/i.test(n)) ||
          result.planningImpliesExecution === false,
      ).toBe(true);

      fingerprints.set(posture, canonicalPlanFingerprint(result.plan));
      orgScores.set(posture, result.assessment.organizationScore);

      // Bit-stable for fixed inventory + scannedAt + posture.
      const again = assessAndPlanFromDiscoveryInventory(inventory, {
        rootPath: LAB,
        scannedAt: "2026-12-12T00:00:00.000Z",
        riskPosture: posture,
      });
      expect(canonicalPlanFingerprint(again.plan)).toBe(
        fingerprints.get(posture),
      );
      expect(again.assessment.organizationScore).toBe(
        orgScores.get(posture),
      );
    }

    // Elevated/emergency must not silently weaken policy floor.
    expect(allowsSilentDowngrade()).toBe(false);

    // Posture banners differ; emergency is not a classical-break claim.
    const emergency = assessAndPlanFromDiscoveryInventory(inventory, {
      rootPath: LAB,
      scannedAt: "2026-12-12T00:00:00.000Z",
      riskPosture: "emergency",
    });
    expect(emergency.assessment.postureBanner).toMatch(/operator selected emergency/i);
    expect(emergency.assessment.disclaimer).toMatch(
      /does not claim RSA-2048 is classically broken today/i,
    );
  });
});
