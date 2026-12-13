/**
 * Compatibility re-export — SoT under capabilities/discovery/evidence-chain.ts.
 */
export {
  CRI_EVIDENCE_CHAIN_ID,
  buildSyntheticEvidenceChain,
  assertEvidenceChainRefuseCrossModelMerge,
  assertLabExposureHonesty,
  evidenceChainFailClosedReasons,
} from "../capabilities/discovery/evidence-chain";
export type {
  EvidenceChainResult,
  LabExposureRecord,
} from "../capabilities/discovery/evidence-chain";
