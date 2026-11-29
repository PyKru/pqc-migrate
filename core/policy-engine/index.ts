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

export function allowsSilentDowngrade(): boolean {
  // Hard policy: never.
  return false;
}

export function assertNoSilentDowngrade(requested: string, negotiated: string) {
  if (requested !== negotiated && !allowsSilentDowngrade()) {
    throw new Error(
      `Refusing silent downgrade from ${requested} to ${negotiated}. Configure an explicit policy override with audit logging.`,
    );
  }
}
