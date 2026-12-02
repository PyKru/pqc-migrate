/**
 * Apps CLI thin entry (CRI-TRANSFORM-01-B17 / TX-P8-APP).
 *
 * Routes capability discovery through existing façades. Does **not** rewrite
 * `cli/pqc-migrate.ts` — that file remains the working operator CLI SoT.
 * Intentionally not a star-export of `cli/` or a command reimplementation.
 */

export {
  CRI_TRANSFORM_APPS_CLI_SLICE,
  CRI_APPS_CLI_ENTRY_ID,
  CRI_APPS_CLI_ENTRY,
  LEGACY_CLI_SOT,
  appsCliRewritesWorkingCli,
  legacyCliRemainsSoT,
  appsCliImpliesEmptySiblingTheater,
} from "./boundary";
export type { CriAppsCliEntryStatus } from "./boundary";

/**
 * Capability façade route table — apps/cli discovers capabilities here.
 * Values are repo-relative package roots (not empty placeholders).
 */
export const CAPABILITY_FACADE_ROUTES = {
  ri: "capabilities/ri",
  discovery: "capabilities/discovery",
  pqc_migration: "capabilities/pqc_migration",
  assurance: "capabilities/assurance",
  resilience_posture: "capabilities/resilience_posture",
} as const;

export type CapabilityFacadeRouteKey = keyof typeof CAPABILITY_FACADE_ROUTES;

export function resolveCapabilityFacadeRoute(
  key: CapabilityFacadeRouteKey,
): (typeof CAPABILITY_FACADE_ROUTES)[CapabilityFacadeRouteKey] {
  return CAPABILITY_FACADE_ROUTES[key];
}

/** Live capability IDs via façades (routing proof — not CLI command rewrite). */
export { CRI_RI_CAPABILITY_ID } from "../../capabilities/ri";
export { CRI_DISCOVERY_CAPABILITY_ID } from "../../capabilities/discovery";
export { CRI_PQM_CAPABILITY_ID } from "../../capabilities/pqc_migration";
export { CRI_ASSURANCE_CAPABILITY_ID } from "../../capabilities/assurance";
export { CRI_RESILIENCE_POSTURE_CAPABILITY_ID } from "../../capabilities/resilience_posture";
