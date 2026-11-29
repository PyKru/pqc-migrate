import type { AssessmentReport } from "../assessment";
import type { DiscoveryReport } from "../discovery";
import type { MigrationPhase } from "../../core/policy-engine";

export interface MigrationPlan {
  createdAt: string;
  recommendedPhase: MigrationPhase;
  sequence: Array<{ dependencyId: string; step: number; action: string }>;
  checkpoints: string[];
  notes: string[];
}

export function planFromAssessment(
  discovery: DiscoveryReport,
  assessment: AssessmentReport,
): MigrationPlan {
  const sequence = assessment.assets.slice(0, 20).map((asset, index) => {
    const dep = discovery.dependencies.find((d) => d.id === asset.dependencyId);
    return {
      dependencyId: asset.dependencyId,
      step: index + 1,
      action: `Assess ${dep?.algorithm ?? "crypto"} (${dep?.purpose ?? "unknown"}) then pilot hybrid-dual re-wrap if key-transport`,
    };
  });

  return {
    createdAt: new Date().toISOString(),
    recommendedPhase: "hybrid-dual",
    sequence,
    checkpoints: [
      "Discovery complete (read-only)",
      "Compatibility report reviewed",
      "Pilot hybrid-dual writes validated",
      "Legacy re-wrap authorized and dual-path proven",
      "PQ-only only after RSA-only consumers cleared",
    ],
    notes: [
      "Do not invalidate certificates automatically.",
      "Signature migration does not protect historical ciphertext.",
      assessment.disclaimer,
    ],
  };
}
