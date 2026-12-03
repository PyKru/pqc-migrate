/**
 * Compatibility re-export (CRI-TRANSFORM-01-B19).
 *
 * SoT moved to `capabilities/ri/ids.ts`. This path remains for existing
 * importers; do not add new logic here.
 */
export type { SrmIdKind } from "../capabilities/ri/ids";
export {
  deterministicToken,
  newSrmId,
  contentSha256,
  canonicalJson,
  digestCanonical,
  parameterTupleHash,
} from "../capabilities/ri/ids";
