/**
 * CRI-PQM migration orchestrator job state machine — SoT after
 * CRI-TRANSFORM-01-B76 leaf extract (TX-P5-PQM second isolatable heavy-dep
 * reversible leaf).
 *
 * Extracted from `migration/orchestration/orchestrator.ts` (compatibility
 * re-export retained at old path). Lab/dry-run stage machine only — not a
 * production cutover grant; does not authorize production migrate / key
 * rotation or close the production-orchestration gap. Default jobs are
 * dry-run. Holds unchanged.
 */

import { randomUUID } from "node:crypto";
import type { MigrationPhase } from "../../core/policy-engine";
import {
  authorizationImpliesProductionCutover,
  requireMutateAuthorization,
} from "../../core/policy-engine";
import { rollbackGuidance } from "./rollback";

export type OrchestratorStage =
  | "discovery"
  | "assessment"
  | "planning"
  | "compatibility-testing"
  | "staging"
  | "canary"
  | "production-rollout"
  | "verification"
  | "legacy-retirement";

export const ORCHESTRATOR_STAGES: OrchestratorStage[] = [
  "discovery",
  "assessment",
  "planning",
  "compatibility-testing",
  "staging",
  "canary",
  "production-rollout",
  "verification",
  "legacy-retirement",
];

export interface OrchestratorCheckpoint {
  stage: OrchestratorStage;
  at: string;
  status: "pending" | "running" | "passed" | "failed" | "rolled-back";
  detail: string;
}

export interface OrchestratorJob {
  id: string;
  createdAt: string;
  targetPhase: MigrationPhase;
  dryRun: boolean;
  authorized: boolean;
  actor?: string;
  canaryPercent: number;
  currentStage: OrchestratorStage;
  checkpoints: OrchestratorCheckpoint[];
  health: {
    errorRate: number;
    decryptSuccessRate: number;
    healthy: boolean;
  };
  status: "active" | "completed" | "rolled-back" | "blocked";
}

function stageIndex(stage: OrchestratorStage) {
  return ORCHESTRATOR_STAGES.indexOf(stage);
}

export function createOrchestratorJob(options: {
  targetPhase?: MigrationPhase;
  dryRun?: boolean;
  /** Legacy boolean gate; soft strings never reach here from CLI. */
  authorize?: boolean;
  /**
   * Optional exact-token gate (only `"YES"`). Soft tokens (`yes`/`true`/`1`)
   * refuse. When set, overrides boolean `authorize`.
   */
  authorizeToken?: string;
  actor?: string;
  canaryPercent?: number;
}): OrchestratorJob {
  const dryRun = options.dryRun ?? true;
  let authorized = options.authorize ?? false;
  if (!dryRun) {
    const decision = requireMutateAuthorization({
      action: "orchestrator.execute",
      authorize: options.authorize,
      authorizeToken: options.authorizeToken,
      actor: options.actor,
      reason: "explicit orchestrator non-dry-run approval — not fleet cutover",
    });
    authorized = decision.authorized;
    // Authorized Decision never implies production cutover / Exit 5–6 Met.
    if (authorizationImpliesProductionCutover(decision) !== false) {
      throw new Error("orchestrator.execute must never imply production cutover");
    }
  }

  const canaryPercent = Math.min(100, Math.max(1, options.canaryPercent ?? 5));
  return {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    targetPhase: options.targetPhase ?? "hybrid-dual",
    dryRun,
    authorized: dryRun ? false : authorized,
    actor: options.actor,
    canaryPercent,
    currentStage: "discovery",
    checkpoints: [],
    health: { errorRate: 0, decryptSuccessRate: 1, healthy: true },
    status: "active",
  };
}

export function advanceOrchestrator(
  job: OrchestratorJob,
  options?: { health?: Partial<OrchestratorJob["health"]>; fail?: boolean },
): OrchestratorJob {
  if (job.status !== "active") return job;

  const health = {
    ...job.health,
    ...options?.health,
  };
  health.healthy =
    health.errorRate < 0.05 && health.decryptSuccessRate >= 0.99;

  const detail = options?.fail
    ? `Stage ${job.currentStage} failed health/compatibility gate`
    : job.dryRun
      ? `Dry-run completed stage ${job.currentStage}`
      : `Stage ${job.currentStage} passed`;

  job.checkpoints.push({
    stage: job.currentStage,
    at: new Date().toISOString(),
    status: options?.fail ? "failed" : "passed",
    detail,
  });
  job.health = health;

  if (options?.fail || !health.healthy) {
    job.status = "blocked";
    return job;
  }

  const idx = stageIndex(job.currentStage);
  if (idx >= ORCHESTRATOR_STAGES.length - 1) {
    job.status = "completed";
    return job;
  }

  // Canary gate: production-rollout requires prior canary success.
  const next = ORCHESTRATOR_STAGES[idx + 1];
  if (next === "production-rollout") {
    const canaryOk = job.checkpoints.some(
      (c) => c.stage === "canary" && c.status === "passed",
    );
    if (!canaryOk) {
      job.status = "blocked";
      job.checkpoints.push({
        stage: "canary",
        at: new Date().toISOString(),
        status: "failed",
        detail: "Cannot enter production-rollout without a passed canary checkpoint",
      });
      return job;
    }
  }

  if (next === "legacy-retirement" && !job.authorized && !job.dryRun) {
    job.status = "blocked";
    job.checkpoints.push({
      stage: next,
      at: new Date().toISOString(),
      status: "failed",
      detail: "Legacy retirement requires explicit authorization",
    });
    return job;
  }

  job.currentStage = next;
  return job;
}

export function rollbackOrchestrator(job: OrchestratorJob): OrchestratorJob {
  job.status = "rolled-back";
  job.checkpoints.push({
    stage: job.currentStage,
    at: new Date().toISOString(),
    status: "rolled-back",
    detail: `Rolled back — ${rollbackGuidance(job.id).steps[0]}`,
  });
  return job;
}

export function orchestratorStatusView(job: OrchestratorJob) {
  return {
    id: job.id,
    status: job.status,
    dryRun: job.dryRun,
    targetPhase: job.targetPhase,
    currentStage: job.currentStage,
    canaryPercent: job.canaryPercent,
    health: job.health,
    checkpoints: job.checkpoints,
    rollback: rollbackGuidance(job.id),
  };
}

export type SerializedOrchestratorJob = OrchestratorJob;

export function serializeOrchestratorJob(
  job: OrchestratorJob,
): SerializedOrchestratorJob {
  return JSON.parse(JSON.stringify(job)) as SerializedOrchestratorJob;
}

export function deserializeOrchestratorJob(
  raw: SerializedOrchestratorJob,
): OrchestratorJob {
  return {
    ...raw,
    checkpoints: [...(raw.checkpoints ?? [])],
    health: { ...raw.health },
  };
}

/**
 * Resume after an interrupted run: if status was active mid-stage, keep position;
 * if blocked with recoverable health, reopen as active for the next advance.
 */
export function resumeOrchestrator(job: OrchestratorJob): OrchestratorJob {
  if (job.status === "completed" || job.status === "rolled-back") {
    return job;
  }
  if (job.status === "blocked") {
    const last = job.checkpoints[job.checkpoints.length - 1];
    if (last?.status === "failed" && job.health.healthy) {
      job.status = "active";
      job.checkpoints.push({
        stage: job.currentStage,
        at: new Date().toISOString(),
        status: "pending",
        detail: "Resumed after interrupted/blocked state with healthy metrics",
      });
    }
    return job;
  }
  job.checkpoints.push({
    stage: job.currentStage,
    at: new Date().toISOString(),
    status: "pending",
    detail: "Resumed after process interruption — continuing from last stage",
  });
  return job;
}
