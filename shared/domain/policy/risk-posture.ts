/**
 * Shared risk-posture labels (CRI-TRANSFORM-01-B08).
 *
 * Capability-agnostic posture levels used by policy, assessment, and
 * operator messaging. Does not reopen holds, authorize production
 * cutover, or rewrite historical assurance verdicts. Full posture-aware
 * negotiation logic remains in `core/policy-engine`.
 */

export const CRI_RISK_POSTURE_SCHEMA_VERSION = "cri-risk-posture-1.0.0" as const;

/** Ordered from least to most severe operator posture. */
export const RISK_POSTURE_LEVELS = [
  "baseline",
  "elevated",
  "emergency",
] as const;

export type RiskPostureLevel = (typeof RISK_POSTURE_LEVELS)[number];

export interface RiskPostureRef {
  schemaVersion: typeof CRI_RISK_POSTURE_SCHEMA_VERSION;
  level: RiskPostureLevel;
  /** Optional operator note — never a hold reopen or cutover grant. */
  notes?: string;
}

export function isRiskPostureLevel(value: string): value is RiskPostureLevel {
  return (RISK_POSTURE_LEVELS as readonly string[]).includes(value);
}

export function createRiskPostureRef(input: {
  level: RiskPostureLevel | string;
  notes?: string;
}): RiskPostureRef {
  const level = String(input.level).trim();
  if (!isRiskPostureLevel(level)) {
    throw new Error(
      `Unknown risk posture level "${input.level}". Expected one of: ${RISK_POSTURE_LEVELS.join(", ")}`,
    );
  }
  return {
    schemaVersion: CRI_RISK_POSTURE_SCHEMA_VERSION,
    level,
    ...(input.notes !== undefined ? { notes: input.notes } : {}),
  };
}

/** Compare severity: emergency > elevated > baseline. */
export function compareRiskPosture(
  a: RiskPostureLevel,
  b: RiskPostureLevel,
): number {
  return RISK_POSTURE_LEVELS.indexOf(a) - RISK_POSTURE_LEVELS.indexOf(b);
}

/**
 * Map legacy `PolicyRiskPosture` string unions onto the shared ref.
 * Unknown values throw — do not invent posture levels.
 */
export function mapLegacyPolicyRiskPosture(
  level: RiskPostureLevel | string,
  notes?: string,
): RiskPostureRef {
  return createRiskPostureRef({ level, notes });
}

/**
 * Posture labels never reopen EXTERNAL_HOLD / Phase-3 / BENCH holds or
 * authorize production cryptographic migration by themselves.
 */
export function riskPostureImpliesHoldReopen(_posture: RiskPostureRef): false {
  return false;
}

export function riskPostureImpliesProductionCutover(
  _posture: RiskPostureRef,
): false {
  return false;
}
