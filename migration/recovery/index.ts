/**
 * Compatibility re-export (CRI-TRANSFORM-01-B51).
 *
 * SoT moved to `capabilities/pqc_migration/recovery.ts`. This path remains
 * for existing importers; do not add new logic here. Lab restore drills ≠
 * production cutover; never auto-delete legacy material.
 */
export {
  backupRecoveryState,
  restoreRecoveryState,
  recoverInterruptedOrchestrator,
  verifyCheckpointRestore,
  interruptedJobExists,
} from "../../capabilities/pqc_migration/recovery";
export type {
  RecoveryBackupManifest,
  RecoveryBackup,
} from "../../capabilities/pqc_migration/recovery";
