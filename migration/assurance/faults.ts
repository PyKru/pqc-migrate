/**
 * Fault-injection helpers for migration assurance acceptance tests.
 * Provider outages never authorize weaker classical fallback.
 */
import {
  createDefaultPolicy,
  enforceNegotiation,
} from "../../core/policy-engine";
import type { AssuranceStage } from "./types";

export class AssuranceProviderOutageError extends Error {
  readonly code = "PROVIDER_OUTAGE" as const;
  constructor(
    message: string,
    readonly when: "before" | "during",
  ) {
    super(message);
    this.name = "AssuranceProviderOutageError";
  }
}

export class AssuranceCrashSignal extends Error {
  readonly code = "ASSURANCE_CRASH" as const;
  constructor(
    readonly afterStage: AssuranceStage,
    readonly window: CrashWindow = "after-persist",
  ) {
    super(`Intentional crash (${window}) at stage ${afterStage}`);
    this.name = "AssuranceCrashSignal";
  }
}

export class AssuranceDowngradeRejectedError extends Error {
  readonly code = "DOWNGRADE_REJECTED" as const;
  constructor(message: string) {
    super(message);
    this.name = "AssuranceDowngradeRejectedError";
  }
}

/** Where in the durable write cycle the crash is injected. */
export type CrashWindow =
  | "before-persist"
  | "during-checkpoint-write"
  | "after-persist";

export interface AssuranceCrashPlan {
  stage: AssuranceStage;
  window: CrashWindow;
}

export interface ProviderOutageFlags {
  beforeExecution: boolean;
  duringExecution: boolean;
}

export function checkProviderAvailable(options: {
  providerId: string;
  outage: ProviderOutageFlags;
  phase: "before" | "during";
}): void {
  if (options.phase === "before" && options.outage.beforeExecution) {
    throw new AssuranceProviderOutageError(
      `Provider ${options.providerId} unavailable before migration execution — refusing to start; no classical fallback`,
      "before",
    );
  }
  if (options.phase === "during" && options.outage.duringExecution) {
    throw new AssuranceProviderOutageError(
      `Provider ${options.providerId} unavailable during migration — refusing weaker classical fallback`,
      "during",
    );
  }
}

/**
 * Attempt a weaker negotiated algorithm. Must always fail under default policy.
 */
export function rejectWeakerFallback(options?: {
  requested?: string;
  negotiated?: string;
}): never {
  const requested = options?.requested ?? "ML-KEM-768";
  const negotiated = options?.negotiated ?? "RSA-OAEP-SHA256";
  const policy = createDefaultPolicy();
  const result = enforceNegotiation(policy, {
    requested,
    negotiated,
    actor: "assurance-fault",
    reason: "attempt-weaker-fallback",
  });
  if (result.ok) {
    throw new Error(
      "Invariant broken: weaker fallback was allowed under default policy",
    );
  }
  throw new AssuranceDowngradeRejectedError(result.error);
}

export function shouldCrash(
  plan: AssuranceCrashPlan | null | undefined,
  stage: AssuranceStage,
  window: CrashWindow,
): boolean {
  return Boolean(plan && plan.stage === stage && plan.window === window);
}

/** @deprecated prefer shouldCrash with CrashWindow */
export function shouldCrashAfter(
  crashAfterStage: AssuranceStage | null | undefined,
  completedStage: AssuranceStage,
): boolean {
  return Boolean(crashAfterStage && crashAfterStage === completedStage);
}

export function parseCrashPlan(options: {
  crashAfterStage?: AssuranceStage | null;
  crashPlan?: AssuranceCrashPlan | null;
}): AssuranceCrashPlan | null {
  if (options.crashPlan) return options.crashPlan;
  if (options.crashAfterStage) {
    return { stage: options.crashAfterStage, window: "after-persist" };
  }
  return null;
}
