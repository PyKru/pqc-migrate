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
  };
  ok: boolean;
  disclaimer: string;
}
