/** Discovery Engine facade — read-only cryptographic inventory. */
export {
  discoverCryptoEstate,
  assessEncryptedData,
  discoverManifestDeps,
  discoverCryptoApiUsage,
  discoverRuntimeCryptoHints,
} from "../../migration/discovery";
export type { DiscoverOptions } from "../../migration/discovery";
export type {
  DiscoveryReport,
  DiscoveredDependency,
  ConfidenceLevel,
  AssessmentStatus,
} from "../../migration/discovery";
export { inventoryCertificates } from "../../infrastructure/certificates/inventory";
export { assessTlsConfigs } from "../../infrastructure/tls/assess";
export { assessSshConfigs } from "../../infrastructure/ssh/assess";
export { assessDatabaseEncryption } from "../../infrastructure/databases/assess";
export { assessCloudKms } from "../../infrastructure/cloud/assess";
/** Normalized multi-collector discovery engine (v1 inventory model). */
export {
  runDiscovery,
  listCollectors,
  discoveryInventoryToCbom,
  assessAndPlanFromDiscoveryInventory,
  projectDiscoveryInventoryForPlanning,
  assertPlanningProjectionHonesty,
  bindDiscoveryInventoryToRiApplicability,
  assertDiscoveryRiBindingHonesty,
  projectDiscoveryInventoryForRi,
  assertDiscoveryRiProjectionHonesty,
} from "../../discovery";
export type {
  DiscoveryRunResult,
  CryptographicAsset,
  DiscoveryScope,
  DiscoveryPlanGoldenPathResult,
  DiscoveryPlanningProjectionResult,
  DiscoveryRiBindingResult,
  DiscoveryRiProjectionResult,
} from "../../discovery";
