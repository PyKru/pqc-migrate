/**
 * Compatibility re-export (CRI-TRANSFORM-01-B56).
 *
 * SoT moved to `capabilities/assurance/ids.ts`. This path remains for
 * existing importers; do not add new logic here. Stable ID helpers only —
 * does not weaken evidence isolation / identity / auth or rewrite verdicts.
 */
export type { CvrIdKind } from "../capabilities/assurance/ids";
export {
  deterministicToken,
  newCvrId,
  contentSha256,
  canonicalJson,
  digestCanonical,
} from "../capabilities/assurance/ids";
