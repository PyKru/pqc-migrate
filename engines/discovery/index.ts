/** Discovery Engine facade — read-only cryptographic inventory. */
export {
  discoverCryptoEstate,
  assessEncryptedData,
} from "../../migration/discovery";
export type {
  DiscoveryReport,
  DiscoveredDependency,
} from "../../migration/discovery";
export { inventoryCertificates } from "../../infrastructure/certificates/inventory";
export { assessTlsConfigs } from "../../infrastructure/tls/assess";
