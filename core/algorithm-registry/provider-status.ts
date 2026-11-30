import { ALGORITHM_REGISTRY } from "./index";
import { listProviders } from "../providers";

export interface ProviderAlgorithmStatus {
  providerId: string;
  algorithmId: string;
  standard: string;
  validationStatus: "implementation-only" | "module-validated-operator-choice";
  parameters: string;
  limitations: string[];
  interoperability: string;
}

/** Standards registry view for every provider × algorithm pairing. */
export function buildProviderStandardsRegistry(): ProviderAlgorithmStatus[] {
  const rows: ProviderAlgorithmStatus[] = [];
  for (const provider of listProviders()) {
    for (const algo of ALGORITHM_REGISTRY) {
      if (algo.family === "aead" || algo.family === "kdf") {
        // Classical AEAD/KDF via OpenSSL/Node for all providers
      }
      rows.push({
        providerId: provider.id,
        algorithmId: algo.id,
        standard: algo.standard,
        validationStatus: "implementation-only",
        parameters: algo.notes ?? algo.id,
        limitations: [
          "Using NIST algorithms does not certify the whole product.",
          "Select FIPS 140-3 validated modules where regulation requires.",
        ],
        interoperability: `Documented in docs/security/cryptographic-standards.md; tested via self-tests/KATs for ${algo.family}`,
      });
    }
  }
  return rows;
}
