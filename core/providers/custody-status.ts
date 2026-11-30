import { pkcs11CapabilityMatrix, softhsmAvailable } from "./pkcs11-softhsm";

/**
 * Wave 4 — custody & cutover realism (honest status, not marketing).
 * SoftHSM classical RSA is a fixture / software PKCS#11 token — not hardware validated.
 */

export type CustodyClass =
  | "software-sealed"
  | "pkcs11-software-fixture"
  | "vendor-pkcs11-planned"
  | "cloud-kms-planned"
  | "not-released";

export interface CustodyStatusReport {
  productId: "enterprise-key-custody";
  productVersion: string;
  hardwareCloudRelease: "not-released";
  softHsm: {
    available: boolean;
    hardwareBacked: false;
    role: "fixture";
    notes: string[];
  };
  prioritizedAdapterPath: {
    id: "cloud-kms-alias-interface";
    /** planned = not started; scaffolded-mock = account-less mock only (not live cloud). */
    status: "planned" | "scaffolded-mock";
    rationale: string;
  };
  certTlsPolicy: {
    autoReplaceProductionCerts: false;
    mode: "assessment-and-sequencing-only";
  };
  fipsPosture: {
    wholeProductFips1403Claimed: false;
    preferProviderSwappableModules: true;
    note: string;
  };
  limitations: Array<"L-HSM-01" | "L-HSM-02" | "L-HSM-03" | "L-HSM-04" | "L-PQC-04">;
  disclaimer: string;
}

export function custodyStatusReport(
  productVersion = "0.1.0-software-sealed+pkcs11-softhsm",
): CustodyStatusReport {
  const soft = softhsmAvailable();
  const matrix = pkcs11CapabilityMatrix();

  return {
    productId: "enterprise-key-custody",
    productVersion,
    hardwareCloudRelease: "not-released",
    softHsm: {
      available: soft.available,
      hardwareBacked: false,
      role: "fixture",
      notes: [
        "SoftHSM classical RSA is a software PKCS#11 fixture for labs/CI — not hardware validated.",
        `backendClass=${matrix.backendClass}; ML-KEM=${matrix.algorithms["ML-KEM"]}`,
        ...soft.notes.slice(0, 3),
      ],
    },
    prioritizedAdapterPath: {
      id: "cloud-kms-alias-interface",
      status: "scaffolded-mock",
      rationale:
        "Account-less cloud-kms-mock exists behind the alias interface (`npm run cloud-kms:mock-evidence`). Prefer one real cloud KMS for 0.2.0-cloud promotion; SoftHSM/vendor PKCS#11 remain alternate. Do not market live cloud custody from the mock alone.",
    },
    certTlsPolicy: {
      autoReplaceProductionCerts: false,
      mode: "assessment-and-sequencing-only",
    },
    fipsPosture: {
      wholeProductFips1403Claimed: false,
      preferProviderSwappableModules: true,
      note: "Regulated pilots should swap in operator-validated FIPS modules via the provider interface; do not claim whole-product FIPS 140-3.",
    },
    limitations: ["L-HSM-01", "L-HSM-02", "L-HSM-03", "L-HSM-04", "L-PQC-04"],
    disclaimer:
      "Custody status is gate-backed honesty, not a claim that real HSM/KMS integration is complete. Limitation statuses move with gate evidence — not marketing copy.",
  };
}
