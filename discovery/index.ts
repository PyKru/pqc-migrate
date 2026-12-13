export * from "./types";
export * from "./inventory-identity";
export * from "./inventory-custody";
export * from "./scope";
export * from "./identity";
export { computeCertificateAssetId } from "./identity";
export * from "./classify";
export * from "./confidence";
export * from "./tls-semantics";
export * from "./orchestrator";
export * from "./cbom-bridge";
export * from "./discovery-plan-bridge";
export * from "./discovery-ri-bridge";
export * from "./evidence-chain";
export * from "./discovery-reassess";
export * from "./certificates-provenance";
export * from "./ssh-provenance";
export * from "./k8s-tls-provenance";
export * from "./tls-config-provenance";
export * from "./apache-tls-provenance";
export * from "./execution-state";
export { listCollectors, runDiscovery } from "./orchestrator";
export { partitionSourceText } from "./collectors/source-code";
export { extractSignatureAlgorithm } from "./collectors/certificates";
export { explainMigrationPriority } from "./prioritize";
export type { MigrationRecommendation } from "./prioritize";
export {
  passiveNetworkCollector,
  ingestPassiveTelemetryRoots,
  correlatePassiveEvents,
  hasExplicitTlsEnrichment,
  buildPassiveArtifactManifest,
  digestsFromInventory,
  verifyPassiveArtifactDigests,
  verifyPassiveArtifactManifest,
  verifyPassiveInventoryArtifacts,
  createVerifiedArtifactSnapshot,
  createVerifiedArtifactSnapshotSync,
  assertSnapshotDigestIntact,
  trustHandleFromSnapshot,
} from "./collectors/passive-network";
export type { VerifiedArtifactSnapshot } from "./collectors/passive-network";
