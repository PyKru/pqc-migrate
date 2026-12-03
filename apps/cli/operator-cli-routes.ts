/**
 * Apps CLI operator-CLI satellite route table (CRI-TRANSFORM-01-B79 /
 * TX-P8-APP thin apps follow-on).
 *
 * Catalogs existing working CLI modules under `cli/` for discovery from
 * `apps/cli/` — does **not** move, rewrite, or reimplement those modules.
 * Working SoT for each satellite remains at the listed path. No empty
 * `apps/api` / `apps/web` theater. Holds unchanged.
 */

import {
  CRI_TRANSFORM_APPS_CLI_OPERATOR_ROUTES_SLICE,
  CRI_APPS_CLI_OPERATOR_ROUTES,
} from "./boundary";

export {
  CRI_TRANSFORM_APPS_CLI_OPERATOR_ROUTES_SLICE,
  CRI_APPS_CLI_OPERATOR_ROUTES,
};

/**
 * Working CLI satellite SoT paths (repo-relative). Apps/cli discovers these;
 * it does not own or rewrite them.
 */
export const OPERATOR_CLI_SOT_ROUTES = {
  /** Primary operator CLI — also `LEGACY_CLI_SOT` on the B17 thin entry. */
  pqcMigrate: "cli/pqc-migrate.ts",
  /** CRI research-intelligence handlers (invoked via pqc-migrate cri …). */
  criResearch: "cli/cri-research.ts",
  /** CVR Phase 2 research handlers. */
  cvrResearch: "cli/cvr-research.ts",
  /** CVR Phase 3 organizational-exposure demo handlers (lab/non-authoritative). */
  cvrPhase3: "cli/cvr-phase3.ts",
} as const;

export type OperatorCliSotRouteKey = keyof typeof OPERATOR_CLI_SOT_ROUTES;

export function resolveOperatorCliSotRoute(
  key: OperatorCliSotRouteKey,
): (typeof OPERATOR_CLI_SOT_ROUTES)[OperatorCliSotRouteKey] {
  return OPERATOR_CLI_SOT_ROUTES[key];
}

export function listOperatorCliSotRoutes(): Array<
  (typeof OPERATOR_CLI_SOT_ROUTES)[OperatorCliSotRouteKey]
> {
  return Object.values(OPERATOR_CLI_SOT_ROUTES);
}
