/**
 * CRI-PQM per-target migration workflow plans — SoT after
 * CRI-TRANSFORM-01-B52 leaf extract (TX-P5-PQM tenth reversible leaf).
 *
 * Extracted from `migration/workflows/targets.ts` (compatibility re-export
 * retained at old path). Target plans only — hybrid is transition-only;
 * never auto-replace production certificates; planning ≠ execution ≠ cutover.
 *
 * CRI-EXIT6-LAB-CADENCE-HONESTY-01: non-dry-run mutate gate matches orch/execute
 * via `requireMutateAuthorization` (boolean and/or exact `authorizeToken: "YES"`;
 * soft tokens refuse). Authorized Decision never implies production cutover.
 * Holds unchanged.
 */

import {
  authorizationImpliesProductionCutover,
  requireMutateAuthorization,
} from "../../core/policy-engine";
import {
  PURE_PQ_DESTINATION,
  purePqEndStateSummary,
} from "./destination-profile";

export type MigrationTargetKind =
  | "application-envelope"
  | "database-tde"
  | "backup-kek"
  | "cloud-kms"
  | "certificate"
  | "tls-terminator";

export interface TargetMigrationPlan {
  kind: MigrationTargetKind;
  dryRun: true | false;
  stages: string[];
  preservesOriginal: true;
  requiresAuthorization: boolean;
  steps: string[];
  rollback: string[];
  /** Wave 2 destination — hybrid remains transition-only. */
  destinationEndState: string;
  hybridRole: "transition-only";
  autoReplaceProductionCerts: false;
}

const STAGE_ORDER = [
  "discovery",
  "assessment",
  "planning",
  "compatibility-testing",
  "simulation",
  "pilot",
  "controlled-rollout",
  "validation",
  "legacy-retirement",
] as const;

export function planTargetMigration(
  kind: MigrationTargetKind,
  options?: {
    authorize?: boolean;
    /**
     * Optional exact-token gate (only `"YES"`). Soft tokens (`yes`/`true`/`1`)
     * refuse. When set, overrides boolean `authorize`.
     */
    authorizeToken?: string;
    dryRun?: boolean;
    actor?: string;
  },
): TargetMigrationPlan {
  const dryRun = options?.dryRun ?? true;
  if (!dryRun) {
    const decision = requireMutateAuthorization({
      action: `migration.target.${kind}`,
      authorize: options?.authorize,
      authorizeToken: options?.authorizeToken,
      actor: options?.actor,
      reason:
        "explicit target-plan non-dry-run approval — not production cutover / Exit 6 Met",
    });
    if (authorizationImpliesProductionCutover(decision) !== false) {
      throw new Error(
        `migration.target.${kind} must never imply production cutover`,
      );
    }
  }

  const common = {
    dryRun: dryRun as true | false,
    stages: [...STAGE_ORDER],
    preservesOriginal: true as const,
    requiresAuthorization: !dryRun,
    destinationEndState: purePqEndStateSummary(),
    hybridRole: "transition-only" as const,
    autoReplaceProductionCerts: false as const,
  };

  switch (kind) {
    case "database-tde":
      return {
        kind,
        ...common,
        steps: [
          "Inventory TDE/KMS wrapping algorithms (read-only).",
          "Confirm DEKs are envelope-wrapped (not raw RSA data encryption).",
          `Wave A: simulate KEK rewrap to hybrid (RSA+${PURE_PQ_DESTINATION.kem}) without rewriting row ciphertext.`,
          "Pilot on non-prod replica; validate restore; retain legacy KEK.",
          `Wave C: new wraps prefer ${PURE_PQ_DESTINATION.kem} + ${PURE_PQ_DESTINATION.aead}; hybrid remains transition-only.`,
          "Roll forward with authorization; retain prior KEK until retention satisfied.",
        ],
        rollback: [
          "Continue decrypting with retained classical KEK.",
          "Stop issuing PQ-only wrapped KEKs.",
        ],
      };
    case "backup-kek":
      return {
        kind,
        ...common,
        steps: [
          "Classify backup retention vs HNDL exposure.",
          "Wave A: rewrap backup KEKs to hybrid envelopes; keep old blobs.",
          "Validate restore from both key generations (break-glass while keys still work).",
          "Assume recorded ciphertext may already be lost if HNDL copies exist — rewrap does not un-leak past harvests.",
        ],
        rollback: ["Restore using retained classical backup KEK."],
      };
    case "cloud-kms":
      return {
        kind,
        ...common,
        steps: [
          "Map CMK/KEK algorithms per region (local-sealed today; vendor cloud adapter is the prioritized Wave 4 path).",
          "Use provider adapter (no raw key export); SoftHSM is a fixture, not hardware validated.",
          "Dual-wrap application DEKs until all consumers upgraded.",
        ],
        rollback: ["Route unwrap to classical CMK alias."],
      };
    case "certificate":
      return {
        kind,
        ...common,
        steps: [
          "Classical renew if near expiry.",
          "Wave D: assess CA PQ issuance; pilot hybrid binding with pinned PQ key.",
          "Assessment + sequencing only — never auto-replace production certificates.",
        ],
        rollback: ["Keep serving classical leaf; disable PQ binding advertise."],
      };
    case "tls-terminator":
      return {
        kind,
        ...common,
        steps: [
          "Map terminator binary to TLS hybrid matrix.",
          "Canary hybrid KEX only where stack documents support.",
          "Wave D: explicit approval before production TLS config change — never auto-replace certs.",
        ],
        rollback: ["Revert terminator config to classical-only listeners."],
      };
    default:
      return {
        kind: "application-envelope",
        ...common,
        steps: [
          "Dry-run hybrid-dual encrypt/decrypt (transition-only bridge).",
          `Authorize execute toward ${PURE_PQ_DESTINATION.kem} + ${PURE_PQ_DESTINATION.signature}; retain legacy RSA blobs.`,
          "Validate RSA and PQ exclusive paths; checkpoint before cutover.",
        ],
        rollback: ["Serve retained legacy RSA blob from checkpoint."],
      };
  }
}

export interface MigrationStatusView {
  jobId: string;
  stage: string;
  dryRun: boolean;
  percent: number;
  authorized: boolean;
  lastEvent: string;
}

export function migrationStatusFromOrchestrator(job: {
  id: string;
  stage: string;
  dryRun: boolean;
  status: string;
  canaryPercent?: number;
  history?: Array<{ detail: string }>;
}): MigrationStatusView {
  const stages = [...STAGE_ORDER];
  const idx = Math.max(0, stages.indexOf(job.stage as (typeof STAGE_ORDER)[number]));
  return {
    jobId: job.id,
    stage: job.stage,
    dryRun: job.dryRun,
    percent: job.status === "completed" ? 100 : Math.round(((idx + 1) / stages.length) * 100),
    authorized: !job.dryRun,
    lastEvent: job.history?.at(-1)?.detail ?? job.status,
  };
}
