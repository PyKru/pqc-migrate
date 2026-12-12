/**
 * Legacy migration-phase union — values align with shared `MigrationPhaseLevel`
 * (CRI-TRANSFORM-01-B10). Prefer `createMigrationPhaseRef` / shared façade for
 * new cross-capability contracts; this alias remains for existing callers.
 * Labels alone never authorize production cutover.
 */
export type MigrationPhase =
  | "rsa-legacy"
  | "hybrid-dual"
  | "pq-primary"
  | "pq-only";

export const MIGRATION_PHASES: MigrationPhase[] = [
  "rsa-legacy",
  "hybrid-dual",
  "pq-primary",
  "pq-only",
];

export const PHASE_META: Record<
  MigrationPhase,
  {
    label: string;
    summary: string;
    emitsRsaWrap: boolean;
    emitsPqWrap: boolean;
    mayBreakRsaOnlyClients: boolean;
  }
> = {
  "rsa-legacy": {
    label: "RSA Legacy",
    summary:
      "Inventory and protect existing RSA systems. New wraps remain RSA-compatible only.",
    emitsRsaWrap: true,
    emitsPqWrap: false,
    mayBreakRsaOnlyClients: false,
  },
  "hybrid-dual": {
    label: "Hybrid Dual",
    summary:
      "Write RSA + ML-KEM wraps so legacy and PQ readers coexist. Recommended production cutover.",
    emitsRsaWrap: true,
    emitsPqWrap: true,
    mayBreakRsaOnlyClients: false,
  },
  "pq-primary": {
    label: "PQ Primary",
    summary:
      "Prefer ML-KEM unwrap while retaining RSA unwrap for unfinished client upgrades.",
    emitsRsaWrap: true,
    emitsPqWrap: true,
    mayBreakRsaOnlyClients: false,
  },
  "pq-only": {
    label: "PQ Only",
    summary:
      "Omit RSA wraps. Enable only after inventory confirms no RSA-only consumers remain.",
    emitsRsaWrap: false,
    emitsPqWrap: true,
    mayBreakRsaOnlyClients: true,
  },
};

export interface AuthorizationGate {
  action: string;
  authorized: boolean;
  actor?: string;
  reason?: string;
}

export function requireAuthorization(
  gate: AuthorizationGate,
): asserts gate is AuthorizationGate & { authorized: true } {
  if (!gate.authorized) {
    throw new Error(
      `Authorization required for "${gate.action}". Pass explicit approval before mutating production crypto state.`,
    );
  }
}

/** Shared authorization decision façade (CRI-TRANSFORM-01-B07). */
export {
  CRI_AUTHORIZATION_DECISION_SCHEMA_VERSION,
  AUTHORIZE_MUTATE_TOKEN,
  createAuthorizationDecision,
  requireExplicitAuthorization,
  resolveMutateAuthorization,
  requireMutateAuthorization,
  toLegacyAuthorizationGate,
  authorizationImpliesProductionCutover,
} from "./authorization";
export type {
  AuthorizationDecision,
  AuthorizationScope,
} from "./authorization";

/** Shared risk-posture labels façade (CRI-TRANSFORM-01-B08). */
export {
  CRI_RISK_POSTURE_SCHEMA_VERSION,
  RISK_POSTURE_LEVELS,
  isRiskPostureLevel,
  createRiskPostureRef,
  compareRiskPosture,
  mapLegacyPolicyRiskPosture,
  riskPostureImpliesHoldReopen,
  riskPostureImpliesProductionCutover,
} from "./risk-posture";
export type { RiskPostureLevel, RiskPostureRef } from "./risk-posture";

/** Shared migration-phase labels façade (CRI-TRANSFORM-01-B10). */
export {
  CRI_MIGRATION_PHASE_SCHEMA_VERSION,
  MIGRATION_PHASE_LEVELS,
  isMigrationPhaseLevel,
  createMigrationPhaseRef,
  compareMigrationPhase,
  mapLegacyMigrationPhase,
  migrationPhaseImpliesProductionCutover,
  migrationPhaseImpliesAutomaticKeyRotation,
} from "./migration-phase";
export type { MigrationPhaseLevel, MigrationPhaseRef } from "./migration-phase";

/** Strength ranking used for downgrade detection (higher = stronger negotiated posture). */
export const ALGORITHM_STRENGTH: Record<string, number> = {
  "RSA-OAEP-SHA256": 10,
  "RSA-PSS-SHA256": 10,
  "X25519": 20,
  "ML-KEM-512": 40,
  "ML-KEM-768": 50,
  "ML-KEM-1024": 60,
  "X25519+ML-KEM-768": 55,
  "ML-DSA-44": 40,
  "ML-DSA-65": 50,
  "ML-DSA-87": 60,
  "SLH-DSA-SHA2-128s": 45,
  "AES-256-GCM": 50,
};

export interface DowngradeEvent {
  at: string;
  requested: string;
  negotiated: string;
  allowed: boolean;
  actor?: string;
  reason?: string;
}

export interface CryptographicPolicy {
  /** Minimum acceptable negotiated algorithm for KEM/key establishment. */
  minKem: string;
  /** Minimum acceptable signature algorithm. */
  minSignature: string;
  /** If false (default), any weaker negotiated algorithm is rejected. */
  allowExplicitDowngrade: boolean;
  /** Optional allowlist of requested→negotiated pairs when explicit downgrade is enabled. */
  allowedDowngrades: Array<{ from: string; to: string }>;
  auditLog: DowngradeEvent[];
}

export function createDefaultPolicy(): CryptographicPolicy {
  return {
    minKem: "ML-KEM-768",
    minSignature: "ML-DSA-65",
    allowExplicitDowngrade: false,
    allowedDowngrades: [],
    auditLog: [],
  };
}

/**
 * Posture-aware policy (Wave 2). Silent downgrades remain forbidden under every posture.
 * Emergency tightens messaging and still requires allowlist + audited reason for any explicit downgrade.
 */
/**
 * Legacy posture union — values align with shared `RiskPostureLevel`
 * (CRI-TRANSFORM-01-B08). Prefer `createRiskPostureRef` / shared façade for
 * new cross-capability contracts; this alias remains for existing callers.
 */
export type PolicyRiskPosture = "baseline" | "elevated" | "emergency";

export function createPolicyForPosture(
  posture: PolicyRiskPosture = "baseline",
): CryptographicPolicy {
  const policy = createDefaultPolicy();
  if (posture === "emergency" || posture === "elevated") {
    // Explicit downgrades stay off by default — operators must enable + allowlist + reason under audit.
    policy.allowExplicitDowngrade = false;
    policy.allowedDowngrades = [];
  }
  return policy;
}

/**
 * Under elevated/emergency posture, refuse downgrades even harder: require
 * posture-tagged reason prefix (`elevated-audit:` / `emergency-audit:`).
 */
export function enforceNegotiationForPosture(
  policy: CryptographicPolicy,
  posture: PolicyRiskPosture,
  options: {
    requested: string;
    negotiated: string;
    actor?: string;
    reason?: string;
  },
): { ok: true } | { ok: false; error: string } {
  if (
    (posture === "emergency" || posture === "elevated") &&
    options.requested !== options.negotiated
  ) {
    const weaker =
      strengthOf(options.negotiated) < strengthOf(options.requested);
    if (weaker) {
      const reason = options.reason ?? "";
      const prefix =
        posture === "emergency" ? "emergency-audit:" : "elevated-audit:";
      if (!reason.startsWith(prefix)) {
        const event = {
          at: new Date().toISOString(),
          requested: options.requested,
          negotiated: options.negotiated,
          allowed: false,
          actor: options.actor,
          reason: options.reason,
        };
        policy.auditLog.unshift(event);
        policy.auditLog = policy.auditLog.slice(0, 100);
        return {
          ok: false,
          error: `${posture === "emergency" ? "Emergency" : "Elevated"} posture refuses downgrade ${options.requested} → ${options.negotiated} without an audited reason prefixed "${prefix}". Silent downgrades are never allowed.`,
        };
      }
    }
  }
  return enforceNegotiation(policy, options);
}

export function strengthOf(algorithm: string): number {
  return ALGORITHM_STRENGTH[algorithm] ?? 0;
}

export function allowsSilentDowngrade(): boolean {
  return false;
}

export function assertNoSilentDowngrade(requested: string, negotiated: string) {
  if (requested !== negotiated && !allowsSilentDowngrade()) {
    throw new Error(
      `Refusing silent downgrade from ${requested} to ${negotiated}. Configure an explicit policy override with audit logging.`,
    );
  }
}

/**
 * Enforce negotiation against policy. Silent downgrades are never allowed.
 * Explicit downgrades require policy.allowExplicitDowngrade + allowlist entry + reason.
 */
export function enforceNegotiation(
  policy: CryptographicPolicy,
  options: {
    requested: string;
    negotiated: string;
    actor?: string;
    reason?: string;
  },
): { ok: true } | { ok: false; error: string } {
  const { requested, negotiated, actor, reason } = options;

  if (requested === negotiated) {
    return { ok: true };
  }

  const weaker = strengthOf(negotiated) < strengthOf(requested);
  if (!weaker) {
    return { ok: true };
  }

  const allowlisted = policy.allowedDowngrades.some(
    (d) => d.from === requested && d.to === negotiated,
  );

  const allowed =
    policy.allowExplicitDowngrade && allowlisted && Boolean(reason);

  const event: DowngradeEvent = {
    at: new Date().toISOString(),
    requested,
    negotiated,
    allowed,
    actor,
    reason,
  };
  policy.auditLog.unshift(event);
  policy.auditLog = policy.auditLog.slice(0, 100);

  if (!allowed) {
    return {
      ok: false,
      error: `Refusing downgrade ${requested} → ${negotiated}. Enable allowExplicitDowngrade, allowlist the pair, and supply a reason.`,
    };
  }

  return { ok: true };
}

export function assertMeetsMinimum(
  policy: CryptographicPolicy,
  kind: "kem" | "signature",
  algorithm: string,
) {
  const minimum = kind === "kem" ? policy.minKem : policy.minSignature;
  if (strengthOf(algorithm) < strengthOf(minimum)) {
    throw new Error(
      `${algorithm} is below policy minimum ${minimum} for ${kind}`,
    );
  }
}
