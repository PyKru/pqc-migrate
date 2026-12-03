/**
 * Compatibility re-export (CRI-TRANSFORM-01-B37).
 *
 * SoT moved to `capabilities/discovery/identity.ts`. This path remains for
 * existing importers; do not add new logic here.
 */
export {
  computeAssetId,
  computeCertificateAssetId,
  fingerprintBytes,
  deduplicateAssets,
} from "../capabilities/discovery/identity";
