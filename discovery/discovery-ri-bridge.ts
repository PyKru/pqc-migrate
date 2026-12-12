/**
 * Compatibility re-export (CRI-DISCOVERY-RI-BINDING-01).
 *
 * SoT: `capabilities/discovery/discovery-ri-bridge.ts`.
 */
export {
  CRI_DISCOVERY_RI_BINDING_ID,
  AUTHORIZE_RI_RISK_ANNOTATION_FEED,
  RI_RANKING_DELTA_EXACT,
  RI_RANKING_DELTA_PARTIAL_PARAMS,
  bindDiscoveryInventoryToRiApplicability,
  assertDiscoveryRiBindingHonesty,
  noteClaimsDiscoveryRiInvent,
  rankingDeltaForMatchQuality,
  buildRankingDeltas,
  applyRiRiskFeedToAssessment,
} from "../capabilities/discovery/discovery-ri-bridge";
export type {
  DiscoveryRiBindingOptions,
  DiscoveryRiBindingResult,
  RiRiskAnnotation,
  RiRankingDelta,
} from "../capabilities/discovery/discovery-ri-bridge";
