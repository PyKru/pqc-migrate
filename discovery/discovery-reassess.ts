/**
 * Compatibility re-export (CRI-DISCOVERY-REASSESS-01).
 *
 * SoT: `capabilities/discovery/discovery-reassess.ts`.
 */
export {
  CRI_DISCOVERY_REASSESS_ID,
  DISCOVERY_REASSESS_BANNERS,
  reassessDiscoveryInventory,
  assertDiscoveryReassessHonesty,
  assertDiscoveryReassessTexts,
  noteClaimsDiscoveryReassessInvent,
  AUTHORIZE_RI_RISK_ANNOTATION_FEED,
  CONTINUOUS_INGESTION_READY_FORBIDDEN,
} from "../capabilities/discovery/discovery-reassess";
export type {
  DiscoveryReassessOptions,
  DiscoveryReassessResult,
  DiscoveryReassessTextSurface,
} from "../capabilities/discovery/discovery-reassess";
