/**
 * Apps CLI thin entry boundary (CRI-TRANSFORM-01-B17 / TX-P8-APP first slice +
 * B79 operator-CLI satellite route table follow-on).
 *
 * Mandate Phase 7 target path `apps/cli/` — establishes a non-empty thin entry
 * that routes through capability façades and documents that the working CLI
 * SoT remains `cli/pqc-migrate.ts`. Does **not** rewrite the working CLI.
 *
 * B79 adds a discovery-only catalog of existing `cli/*.ts` satellite SoT paths
 * without moving or reimplementing them.
 *
 * No empty `apps/api` / `apps/web` theater this batch. No dual-inventory merge,
 * no rename, no mass moves. Holds unchanged.
 */

export const CRI_TRANSFORM_APPS_CLI_SLICE = "CRI-TRANSFORM-01-B17" as const;
export const CRI_TRANSFORM_APPS_CLI_OPERATOR_ROUTES_SLICE =
  "CRI-TRANSFORM-01-B79" as const;

export const CRI_APPS_CLI_ENTRY_ID = "apps/cli" as const;

/** Absolute-from-repo-root path of the working operator CLI (unchanged SoT). */
export const LEGACY_CLI_SOT = "cli/pqc-migrate.ts" as const;

export const CRI_APPS_CLI_ENTRY = {
  slice: CRI_TRANSFORM_APPS_CLI_SLICE,
  ledgerTask: "TX-P8-APP",
  entryId: CRI_APPS_CLI_ENTRY_ID,
  /** Working CLI remains SoT — this package is a thin routing entry only. */
  legacyCliSoT: LEGACY_CLI_SOT,
  targetPackage: "apps/cli",
  status: "THIN_ENTRY" as const,
  movesPerformed: false,
  rewritesWorkingCli: false,
  emptySiblingTheater: false,
} as const;

export type CriAppsCliEntryStatus = typeof CRI_APPS_CLI_ENTRY.status;

export const CRI_APPS_CLI_OPERATOR_ROUTES = {
  slice: CRI_TRANSFORM_APPS_CLI_OPERATOR_ROUTES_SLICE,
  ledgerTask: "TX-P8-APP",
  batchId: "TX-B79-001",
  entryId: CRI_APPS_CLI_ENTRY_ID,
  moduleId: "operator-cli-routes",
  toPath: "apps/cli/operator-cli-routes.ts",
  status: "THIN_ROUTE_TABLE" as const,
  movesPerformed: false,
  compatibilityReExportAtOldPath: false,
  massMove: false,
  reversible: true,
  /** Discovery-only catalog — does not rewrite any working CLI module. */
  rewritesWorkingCli: false,
  /** Satellites remain SoT under cli/; apps/cli does not own them. */
  satellitesRemainUnderCli: true,
  /** Still no empty apps/api or apps/web theater. */
  emptySiblingTheater: false,
} as const;

export type CriAppsCliOperatorRoutesStatus =
  typeof CRI_APPS_CLI_OPERATOR_ROUTES.status;

export function appsCliRewritesWorkingCli(
  _entry: typeof CRI_APPS_CLI_ENTRY = CRI_APPS_CLI_ENTRY,
): false {
  void _entry;
  return false;
}

export function legacyCliRemainsSoT(
  _entry: typeof CRI_APPS_CLI_ENTRY = CRI_APPS_CLI_ENTRY,
): true {
  void _entry;
  return true;
}

export function appsCliImpliesEmptySiblingTheater(
  _entry: typeof CRI_APPS_CLI_ENTRY = CRI_APPS_CLI_ENTRY,
): false {
  void _entry;
  return false;
}

export function appsCliOperatorRoutesRewriteWorkingCli(
  _routes: typeof CRI_APPS_CLI_OPERATOR_ROUTES = CRI_APPS_CLI_OPERATOR_ROUTES,
): false {
  void _routes;
  return false;
}
