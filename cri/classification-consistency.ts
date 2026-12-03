/**
 * Compatibility re-export (CRI-TRANSFORM-01-B22).
 *
 * SoT moved to `capabilities/ri/classification-consistency.ts`. This path
 * remains for existing importers; do not add new logic here.
 */
export type { StructureConsistencyResult } from "../capabilities/ri/classification-consistency";
export {
  evaluateStructureConsistency,
  consistencyBlocksTrusted,
} from "../capabilities/ri/classification-consistency";
