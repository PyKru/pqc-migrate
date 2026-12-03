/**
 * Compatibility re-export (CRI-TRANSFORM-01-B36).
 *
 * SoT moved to `capabilities/discovery/scope.ts`. This path remains for
 * existing importers; do not add new logic here.
 */
export type { DiscoveryScopeInput } from "../capabilities/discovery/scope";
export {
  DiscoveryScopeError,
  resolveFilesystemRoots,
  buildDiscoveryScope,
  assertPathInScope,
} from "../capabilities/discovery/scope";
