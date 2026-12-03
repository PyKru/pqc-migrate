/**
 * Compatibility re-export (CRI-TRANSFORM-01-B30).
 *
 * SoT moved to `capabilities/ri/ingest-scale-authorization-gate.ts`. This path
 * remains for existing importers; do not add new logic here.
 */
export type {
  IngestScaleTrackId,
  IngestScaleTrackEvidence,
  IngestScaleGateEvidence,
} from "../capabilities/ri/ingest-scale-authorization-gate";
export {
  INGEST_SCALE_ENGINEERING_SLICE,
  INGEST_SCALE_GATE_RESOLUTION_STATUS,
  INGEST_SCALE_TRACK_STATE,
  INGEST_SCALE_ENFORCEMENT_ACTION,
  INGEST_SCALE_PRODUCT_BASELINE,
  INGEST_SCALE_SCHEMA_VERSION,
  INGEST_SCALE_ENG17_VERDICT,
  INGEST_SCALE_CRI00_DISPOSITION,
  CONTINUOUS_INGESTION_READY_FORBIDDEN,
  SCALE_VALIDATION_AUTHORIZED_FORBIDDEN,
  INGEST_SCALE_TRACKS,
  INGEST_SCALE_TRACK_META,
  INGEST_SCALE_REJECTED_INFERENCES,
  INGEST_SCALE_NON_CLAIMS,
  INGEST_SCALE_PACK_DOCUMENTS,
  INGEST_SCALE_EVIDENCE_PATH,
  INGEST_SCALE_CONTROLS_FILE,
  buildIngestScaleGateEvidence,
  ingestScaleGateDigest,
  readIngestScaleEvidenceFile,
  assertIngestScaleEvidenceConsistent,
  assertIngestScaleExecutionTreesPresent,
  assertIngestScaleExecutionTreesAbsent,
  parseIngestScaleApprovalCheckboxes,
} from "../capabilities/ri/ingest-scale-authorization-gate";
