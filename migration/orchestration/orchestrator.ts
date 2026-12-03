/**
 * Compatibility re-export (CRI-TRANSFORM-01-B76).
 *
 * SoT moved to `capabilities/pqc_migration/orchestration.ts`. This path remains
 * for existing importers; do not add new logic here. Lab/dry-run stage machine ≠
 * production cutover; does not authorize production migrate / key rotation or
 * close the production-orchestration gap.
 */
export {
  ORCHESTRATOR_STAGES,
  createOrchestratorJob,
  advanceOrchestrator,
  rollbackOrchestrator,
  orchestratorStatusView,
  serializeOrchestratorJob,
  deserializeOrchestratorJob,
  resumeOrchestrator,
} from "../../capabilities/pqc_migration/orchestration";
export type {
  OrchestratorStage,
  OrchestratorCheckpoint,
  OrchestratorJob,
  SerializedOrchestratorJob,
} from "../../capabilities/pqc_migration/orchestration";
