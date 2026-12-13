/**
 * CRI-ENTERPRISE-TRANSFORM-04 — reassess→RI→plan evidence schema lock
 * (carried forward from TRANSFORM-02/03 W8).
 *
 * Machine-checks the honesty envelope of a DiscoveryReassessResult without
 * claiming CONTINUOUS_INGESTION_READY, org CONFIRMED, Exit 5/6 Met, or
 * production orchestration closed.
 */
import { CONTINUOUS_INGESTION_READY_FORBIDDEN } from "../ri/ingest-scale-authorization-gate";
import {
  assertDiscoveryReassessHonesty,
  CRI_DISCOVERY_REASSESS_ID,
  type DiscoveryReassessResult,
} from "./discovery-reassess";

export const CRI_REASSESS_EVIDENCE_SCHEMA_ID =
  "cri-reassess-ri-plan-evidence-1.0.0" as const;

export const CRI_REASSESS_EVIDENCE_MISSION =
  "CRI-ENTERPRISE-TRANSFORM-04" as const;

export type ReassessEvidenceEnvelope = {
  schemaId: typeof CRI_REASSESS_EVIDENCE_SCHEMA_ID;
  mission: typeof CRI_REASSESS_EVIDENCE_MISSION;
  reassessId: typeof CRI_DISCOVERY_REASSESS_ID;
  reassessmentImpliesIngestionReady: false;
  continuousIngestionReady: false;
  readinessClaim: null;
  organizationalConfirmed: false;
  mergesDualInventory: false;
  planningImpliesExecution: false;
  forbiddenReadinessToken: typeof CONTINUOUS_INGESTION_READY_FORBIDDEN;
  claimsExit5Met: false;
  claimsExit6Met: false;
  inventoryAssetCount: number;
  planWaveCount: number;
  correlatedAssetIds: string[];
  includeRi: boolean;
  honestyBanners: string[];
  limitations: string[];
};

export type ReassessEvidenceValidation = {
  ok: boolean;
  envelope: ReassessEvidenceEnvelope | null;
  issues: string[];
};

/**
 * Project a reassess result into a locked evidence envelope (honesty fields only).
 */
export function buildReassessEvidenceEnvelope(
  result: DiscoveryReassessResult,
): ReassessEvidenceEnvelope {
  assertDiscoveryReassessHonesty(result);
  return {
    schemaId: CRI_REASSESS_EVIDENCE_SCHEMA_ID,
    mission: CRI_REASSESS_EVIDENCE_MISSION,
    reassessId: result.reassessId,
    reassessmentImpliesIngestionReady: false,
    continuousIngestionReady: false,
    readinessClaim: null,
    organizationalConfirmed: false,
    mergesDualInventory: false,
    planningImpliesExecution: false,
    forbiddenReadinessToken: CONTINUOUS_INGESTION_READY_FORBIDDEN,
    claimsExit5Met: false,
    claimsExit6Met: false,
    inventoryAssetCount: result.inventoryAssetCount,
    planWaveCount: result.planWaveCount,
    correlatedAssetIds: [...result.correlatedAssetIds].sort(),
    includeRi: result.riBinding !== null,
    honestyBanners: [...result.honestyBanners],
    limitations: [...result.limitations],
  };
}

/**
 * Fail-closed validation of a reassess evidence envelope (JSON-safe).
 */
export function validateReassessEvidenceEnvelope(
  input: unknown,
): ReassessEvidenceValidation {
  const issues: string[] = [];
  if (!input || typeof input !== "object") {
    return { ok: false, envelope: null, issues: ["envelope must be an object"] };
  }
  const raw = input as Record<string, unknown>;

  const requireFalse = (key: string) => {
    if (raw[key] !== false) issues.push(`${key} must be literal false`);
  };
  const requireNull = (key: string) => {
    if (raw[key] !== null) issues.push(`${key} must be null`);
  };

  if (raw.schemaId !== CRI_REASSESS_EVIDENCE_SCHEMA_ID) {
    issues.push(`schemaId must be ${CRI_REASSESS_EVIDENCE_SCHEMA_ID}`);
  }
  if (raw.mission !== CRI_REASSESS_EVIDENCE_MISSION) {
    issues.push(`mission must be ${CRI_REASSESS_EVIDENCE_MISSION}`);
  }
  if (raw.reassessId !== CRI_DISCOVERY_REASSESS_ID) {
    issues.push(`reassessId must be ${CRI_DISCOVERY_REASSESS_ID}`);
  }
  requireFalse("reassessmentImpliesIngestionReady");
  requireFalse("continuousIngestionReady");
  requireNull("readinessClaim");
  requireFalse("organizationalConfirmed");
  requireFalse("mergesDualInventory");
  requireFalse("planningImpliesExecution");
  requireFalse("claimsExit5Met");
  requireFalse("claimsExit6Met");
  if (raw.forbiddenReadinessToken !== CONTINUOUS_INGESTION_READY_FORBIDDEN) {
    issues.push("forbiddenReadinessToken must pin CONTINUOUS_INGESTION_READY");
  }
  if (typeof raw.inventoryAssetCount !== "number" || raw.inventoryAssetCount < 0) {
    issues.push("inventoryAssetCount must be a non-negative number");
  }
  if (typeof raw.planWaveCount !== "number" || raw.planWaveCount < 0) {
    issues.push("planWaveCount must be a non-negative number");
  }
  if (!Array.isArray(raw.correlatedAssetIds)) {
    issues.push("correlatedAssetIds must be an array");
  }
  if (typeof raw.includeRi !== "boolean") {
    issues.push("includeRi must be boolean");
  }
  if (!Array.isArray(raw.honestyBanners) || raw.honestyBanners.length === 0) {
    issues.push("honestyBanners must be a non-empty array");
  }
  if (!Array.isArray(raw.limitations) || raw.limitations.length === 0) {
    issues.push("limitations must be a non-empty array");
  }

  if (issues.length > 0) {
    return { ok: false, envelope: null, issues };
  }

  return {
    ok: true,
    envelope: raw as unknown as ReassessEvidenceEnvelope,
    issues: [],
  };
}
