/**
 * CRI-PQM operational readiness evidence types — SoT after
 * CRI-TRANSFORM-01-B53 leaf extract (TX-P5-PQM eleventh reversible leaf).
 *
 * Extracted from `migration/readiness/types.ts` (compatibility re-export
 * retained at old path). Type shapes for readiness demo evidence only —
 * not production readiness, not fleet orchestration, not a cutover grant.
 * Holds unchanged.
 */

/**
 * Operational PQC migration readiness — evidence types.
 * Mirrors architecture: Legacy → Migration layer → Classical | PQ → Evidence.
 */

export type ReadinessArea =
  | "migration-inventory"
  | "hybrid-transition"
  | "key-lifecycle"
  | "protocol-interoperability"
  | "failure-recovery";

export type StepStatus = "pass" | "fail" | "skip";

export interface ReadinessStepResult {
  id: string;
  area: ReadinessArea;
  title: string;
  status: StepStatus;
  detail: string;
  evidence?: Record<string, unknown>;
}

export interface MigrationArchitectureLayer {
  id: "legacy-application" | "pqc-migration-layer" | "split-execution" | "migration-evidence";
  label: string;
  findings: string[];
}

/**
 * Durable assurance bind produced by the readiness demo (local-first single-op).
 * Not fleet orchestration; not production readiness. P0.1 IR is PASS_WITH_LIMITATIONS only.
 */
export interface ReadinessAssuranceBinding {
  enabled: true;
  assuranceRoot: string;
  storePath: string;
  runId: string;
  operationId: string;
  evidenceContentSha256: string;
  policyFingerprint: string;
  verifyOutcome: "verification_true" | "verification_false" | "input_rejected";
  status: string;
  limitations: string[];
}

export interface MigrationReadinessReport {
  kind: "migration-readiness-demo";
  schemaVersion: "1.0.0";
  packageVersion: "0.1.0";
  demoId: string;
  createdAt: string;
  commitSha: string;
  estatePath: string;
  architecture: MigrationArchitectureLayer[];
  areas: Record<
    ReadinessArea,
    { status: StepStatus; steps: ReadinessStepResult[] }
  >;
  summary: {
    passed: number;
    failed: number;
    skipped: number;
    silentDowngradePrevented: boolean;
    classicalCompatible: boolean;
    pqOperational: boolean;
    hybridOperational: boolean;
    rollbackVerified: boolean;
    /** Independent verifyAssuranceStore pass on the bound assurance run. */
    assuranceEvidenceVerified: boolean;
  };
  /** Operation-bound migration/assurance store produced under the demo outDir. */
  assuranceBinding: ReadinessAssuranceBinding | null;
  ok: boolean;
  disclaimer: string;
}
