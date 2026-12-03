/**
 * CVR-01 Phase 3 — organizational asset matching.
 *
 * SoT barrel after CRI-TRANSFORM-01-B70 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/organizational-exposure/` (compat barrel retained at old
 * path). Technical scope ≠ organizational exposure. Does not reopen CRI-00
 * EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or rewrite verdicts.
 */
export type {
  OrgMatchQuality,
  OrgInventoryTrustLabel,
  OrgAssetInput,
  OrgAssetMatch,
  OrgMatchRunResult,
  ExposureAuthorityLabel,
  Phase3ExposureRecord,
} from "./types";
export type { MatchOrgAssetsInput } from "./match";
export { matchOrganizationalAssets } from "./match";
