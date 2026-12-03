/**
 * Compatibility re-export (CRI-TRANSFORM-01-B32).
 *
 * SoT moved to `capabilities/discovery/safe-fs.ts`. This path remains for
 * existing importers; do not add new logic here.
 */
export {
  DiscoveryFsError,
  readFileNoFollowSync,
  readFileNoFollow,
  lstatNoThrow,
} from "../capabilities/discovery/safe-fs";
