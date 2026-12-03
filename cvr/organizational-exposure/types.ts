/**
 * Compatibility re-export (CRI-TRANSFORM-01-B70).
 *
 * SoT moved to `capabilities/assurance/organizational-exposure/types.ts`.
 * This path remains for existing importers; do not add new logic here.
 */
export type {
  OrgMatchQuality,
  OrgInventoryTrustLabel,
  OrgAssetInput,
  OrgAssetMatch,
  OrgMatchRunResult,
  ExposureAuthorityLabel,
  Phase3ExposureRecord,
} from "../../capabilities/assurance/organizational-exposure/types";
