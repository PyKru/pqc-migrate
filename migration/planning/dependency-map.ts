/**
 * Compatibility re-export (CRI-TRANSFORM-01-B47).
 *
 * SoT moved to `capabilities/pqc_migration/dependency-map.ts`. This path remains
 * for existing importers; do not add new logic here. Sequencing / dependency-map
 * only — never auto-replace production certificates.
 */
export {
  buildDependencyMap,
  buildSequencingReport,
} from "../../capabilities/pqc_migration/dependency-map";
export type {
  DependencyNode,
  DependencyEdge,
  DependencyMap,
  SequencingReport,
} from "../../capabilities/pqc_migration/dependency-map";
