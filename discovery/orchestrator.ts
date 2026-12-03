/**
 * Compatibility re-export (CRI-TRANSFORM-01-B40).
 *
 * SoT moved to `capabilities/discovery/orchestrator.ts`. This path remains for
 * existing importers; do not add new logic here.
 */
export { listCollectors, runDiscovery } from "../capabilities/discovery/orchestrator";
