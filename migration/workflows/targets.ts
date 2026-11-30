import { requireAuthorization } from "../../core/policy-engine";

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
  options?: { authorize?: boolean; dryRun?: boolean },
): TargetMigrationPlan {
  const dryRun = options?.dryRun ?? true;
  const authorize = options?.authorize ?? false;
  if (!dryRun) {
    requireAuthorization({
      action: `migration.target.${kind}`,
      authorized: authorize,
      reason: "production target migration",
    });
  }

  const common = {
    dryRun: dryRun as true | false,
    stages: [...STAGE_ORDER],
    preservesOriginal: true as const,
    requiresAuthorization: !dryRun,
  };

  switch (kind) {
    case "database-tde":
      return {
        kind,
        ...common,
        steps: [
          "Inventory TDE/KMS wrapping algorithms (read-only).",
          "Confirm DEKs are envelope-wrapped (not raw RSA data encryption).",
          "Simulate KEK rewrap to hybrid (RSA+ML-KEM) without rewriting row ciphertext.",
          "Pilot on non-prod replica; validate restore.",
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
          "Rewrap backup KEKs to hybrid envelopes; keep old blobs.",
          "Validate restore from both key generations.",
        ],
        rollback: ["Restore using retained classical backup KEK."],
      };
    case "cloud-kms":
      return {
        kind,
        ...common,
        steps: [
          "Map CMK/KEK algorithms per region.",
          "Use provider adapter (no raw key export).",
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
          "Assess CA PQ issuance; pilot hybrid binding with pinned PQ key.",
          "Never auto-replace production certificates.",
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
          "Explicit approval before production TLS config change.",
        ],
        rollback: ["Revert terminator config to classical-only listeners."],
      };
    default:
      return {
        kind: "application-envelope",
        ...common,
        steps: [
          "Dry-run hybrid-dual encrypt/decrypt.",
          "Authorize execute; retain legacy RSA blobs.",
          "Validate RSA and PQ exclusive paths.",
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
