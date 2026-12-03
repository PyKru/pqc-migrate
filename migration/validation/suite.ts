/**
 * Compatibility re-export (CRI-TRANSFORM-01-B54).
 *
 * SoT moved to `capabilities/pqc_migration/validation-suite.ts`. This path
 * remains for existing importers; do not add new logic here. Lab/interop suite
 * report ≠ production cutover / migrate authorization.
 */
export { runValidationSuite } from "../../capabilities/pqc_migration/validation-suite";
export type { ValidationSuiteReport } from "../../capabilities/pqc_migration/validation-suite";
