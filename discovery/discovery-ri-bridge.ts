/**
 * Compatibility re-export (CRI-DISCOVERY-RI-BINDING-01).
 *
 * SoT: `capabilities/discovery/discovery-ri-bridge.ts`.
 */
export {
  CRI_DISCOVERY_RI_BINDING_ID,
  AUTHORIZE_RI_RISK_ANNOTATION_FEED,
  bindDiscoveryInventoryToRiApplicability,
  assertDiscoveryRiBindingHonesty,
  noteClaimsDiscoveryRiInvent,
} from "../capabilities/discovery/discovery-ri-bridge";
export type {
  DiscoveryRiBindingOptions,
  DiscoveryRiBindingResult,
  RiRiskAnnotation,
} from "../capabilities/discovery/discovery-ri-bridge";
