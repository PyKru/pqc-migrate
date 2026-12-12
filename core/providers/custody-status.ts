import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { pkcs11CapabilityMatrix, softhsmAvailable } from "./pkcs11-softhsm";
import { awsKmsConfigFromEnv } from "./aws-kms-live";
import { resolveCloudKmsBackend } from "./cloud-kms-adapter";
import {
  SOFTHSM_SOFTWARE_FIXTURE_NOTE,
  assertSoftHsmHonesty,
} from "./softhsm-honesty";
import {
  assertCloudKmsHonesty,
  cloudKmsHonestyBanners,
} from "./cloud-kms-honesty";

/**
 * Wave 4 — custody & cutover realism (honest status, not marketing).
 * SoftHSM classical RSA is a fixture / software PKCS#11 token — not hardware validated.
 * AWS KMS adapter is live-capable; promotion to GATE 0.2.0-cloud needs soak evidence.
 * cloud-kms-mock ≠ live; LocalStack ≠ production AWS; no whole-product FIPS invent.
 */

export type CustodyClass =
  | "software-sealed"
  | "pkcs11-software-fixture"
  | "vendor-pkcs11-planned"
  | "cloud-kms-planned"
  | "cloud-kms-aws-adapter"
  | "not-released";

export interface CustodyStatusReport {
  productId: "enterprise-key-custody";
  productVersion: string;
  hardwareCloudRelease: "not-released" | "adapter-ready";
  softHsm: {
    available: boolean;
    hardwareBacked: false;
    role: "fixture";
    notes: string[];
  };
  cloudKms: {
    backend: "mock" | "aws";
    live: boolean;
    liveServiceVerified: false;
    promotionEligible: boolean;
    gatePromoted: false;
    wholeProductFips1403Claimed: false;
    status: "planned" | "scaffolded-mock" | "aws-configured" | "soak-recorded";
    notes: string[];
  };
  prioritizedAdapterPath: {
    id: "cloud-kms-alias-interface";
    /** planned | scaffolded-mock | aws-configured | soak-recorded */
    status: "planned" | "scaffolded-mock" | "aws-configured" | "soak-recorded";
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

function soakRecorded(): boolean {
  try {
    const p = path.resolve(process.cwd(), "docs/evidence/cloud-kms-soak-latest.json");
    if (!existsSync(p)) return false;
    const j = JSON.parse(readFileSync(p, "utf8")) as {
      live?: boolean;
      roundTripOk?: boolean;
      mode?: string;
      promotionEligible?: boolean;
    };
    // Fixture-mock / non-live artifacts never count as soak-recorded.
    if (j.live !== true || j.roundTripOk !== true) return false;
    if (j.mode === "fixture-mock") return false;
    if (j.promotionEligible === false) return false;
    return true;
  } catch {
    return false;
  }
}

export function custodyStatusReport(
  productVersion = "0.1.0-software-sealed+pkcs11-softhsm+cloud-kms",
): CustodyStatusReport {
  const soft = softhsmAvailable();
  const matrix = pkcs11CapabilityMatrix();
  const aws = awsKmsConfigFromEnv();
  const backend = resolveCloudKmsBackend();
  const soak = soakRecorded();

  let status: CustodyStatusReport["prioritizedAdapterPath"]["status"] =
    "scaffolded-mock";
  let rationale =
    "Account-less cloud-kms-mock available (`npm run cloud-kms:mock-evidence`). Set PQC_CLOUD_KMS_* for AWS/LocalStack live path; promote GATE 0.2.0-cloud only with soak evidence.";

  if (soak) {
    status = "soak-recorded";
    rationale =
      "Live soak evidence present at docs/evidence/cloud-kms-soak-latest.json (AWS or LocalStack). Still not a FIPS whole-product claim; SoftHSM remains a software fixture.";
  } else if (aws.configured || backend === "aws") {
    status = "aws-configured";
    rationale =
      "AWS/LocalStack KMS credentials/endpoint configured — run `npm run cloud-kms:soak-evidence` to record live soak for GATE 0.2.0-cloud.";
  }

  const softHsm = {
    available: soft.available,
    hardwareBacked: false as const,
    role: "fixture" as const,
    notes: [
      SOFTHSM_SOFTWARE_FIXTURE_NOTE,
      "SoftHSM classical RSA is a software PKCS#11 fixture for labs/CI — not hardware validated.",
      `backendClass=${matrix.backendClass}; ML-KEM=${matrix.algorithms["ML-KEM"]}`,
      ...soft.notes.slice(0, 3),
    ],
  };
  assertSoftHsmHonesty({
    hardwareBacked: softHsm.hardwareBacked,
    backendClass: matrix.backendClass,
    provider: matrix.provider,
    role: softHsm.role,
    notes: softHsm.notes,
    algorithms: matrix.algorithms,
  });

  const cloudBackend = backend === "aws" ? ("aws" as const) : ("mock" as const);
  const localStack = Boolean(process.env.PQC_CLOUD_KMS_ENDPOINT);
  const cloudLive = cloudBackend === "aws" && soak;
  const cloudKms = {
    backend: cloudBackend,
    live: cloudLive,
    liveServiceVerified: false as const,
    promotionEligible: cloudBackend === "mock" ? false : soak,
    gatePromoted: false as const,
    wholeProductFips1403Claimed: false as const,
    status,
    notes: [
      ...cloudKmsHonestyBanners({
        backend: cloudBackend,
        localStack,
      }),
      `backend=${cloudBackend}; adapterStatus=${status}; soakRecorded=${String(soak)}`,
    ],
  };
  assertCloudKmsHonesty({
    backend: cloudKms.backend,
    provider: cloudBackend === "mock" ? "cloud-kms-mock" : "aws-kms",
    live: cloudKms.live,
    mode: cloudBackend === "mock" ? "fixture-mock" : "live",
    localStack,
    promotionEligible: cloudKms.promotionEligible,
    gatePromoted: cloudKms.gatePromoted,
    wholeProductFips1403Claimed: cloudKms.wholeProductFips1403Claimed,
    liveServiceVerified: cloudKms.liveServiceVerified,
    notes: cloudKms.notes,
  });

  return {
    productId: "enterprise-key-custody",
    productVersion,
    hardwareCloudRelease: soak || aws.configured ? "adapter-ready" : "not-released",
    softHsm,
    cloudKms,
    prioritizedAdapterPath: {
      id: "cloud-kms-alias-interface",
      status,
      rationale,
    },
    certTlsPolicy: {
      autoReplaceProductionCerts: false,
      mode: "assessment-and-sequencing-only",
    },
    fipsPosture: {
      wholeProductFips1403Claimed: false,
      preferProviderSwappableModules: true,
      note: "Regulated pilots should swap in operator-validated FIPS modules via the provider interface; do not claim whole-product FIPS 140-3. Production mode: PQC_PRODUCTION=1 + npm run custody:production-check.",
    },
    limitations: ["L-HSM-01", "L-HSM-02", "L-HSM-03", "L-HSM-04", "L-PQC-04"],
    disclaimer:
      "Custody status is gate-backed honesty. AWS KMS adapter can be live; SoftHSM is not hardware; cloud-kms-mock is not live. No certification claim is implied.",
  };
}
