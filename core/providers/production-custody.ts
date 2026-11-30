/**
 * Production custody go/no-go — refuses unsafe defaults without claiming certification.
 *
 * `PQC_PRODUCTION=1` enables hard checks. This is operational readiness, not FIPS
 * or third-party certification (see L-PQC-04 / L-SEC-01).
 */
import { existsSync } from "node:fs";
import { awsKmsConfigFromEnv } from "./aws-kms-live";
import { softhsmAvailable } from "./pkcs11-softhsm";
import { resolveCloudKmsBackend } from "./cloud-kms-adapter";

export type ProductionCustodyCheck = {
  id: string;
  ok: boolean;
  detail: string;
};

export type ProductionCustodyReport = {
  productionMode: boolean;
  ready: boolean;
  certifiedClaimAllowed: false;
  checks: ProductionCustodyCheck[];
  custodyPath: "aws-kms" | "vendor-pkcs11" | "softhsm-fixture" | "local-sealed" | "none";
  notes: string[];
};

const DEV_MASTER = "pqc-migrate-dev-kms-master-not-for-production";

export function assertProductionCustody(): ProductionCustodyReport {
  const productionMode =
    process.env.PQC_PRODUCTION === "1" ||
    process.env.PQC_PRODUCTION === "true";
  const checks: ProductionCustodyCheck[] = [];
  const notes: string[] = [
    "certifiedClaimAllowed is always false — no whole-product FIPS / lab certification from this check.",
  ];

  const master = process.env.PQC_KMS_MASTER_KEY || "";
  checks.push({
    id: "no-dev-kms-master",
    ok: !productionMode || (master.length >= 32 && master !== DEV_MASTER),
    detail: productionMode
      ? master && master !== DEV_MASTER
        ? "PQC_KMS_MASTER_KEY set to non-default value"
        : "PQC_KMS_MASTER_KEY must be set (≥32 chars) and not the dev default"
      : "Skipped (PQC_PRODUCTION not enabled)",
  });

  const aws = awsKmsConfigFromEnv();
  const backend = resolveCloudKmsBackend();
  const soft = softhsmAvailable();
  const vendorModule =
    process.env.PKCS11_MODULE || process.env.PQC_PKCS11_MODULE || "";
  const allowSoftHsmProd =
    process.env.PQC_ALLOW_SOFTHSM_PRODUCTION === "1" ||
    process.env.PQC_ALLOW_SOFTHSM_PRODUCTION === "true";

  const awsOk = backend === "aws" && aws.configured;
  const vendorPkcs11 =
    Boolean(vendorModule) &&
    !/softhsm/i.test(vendorModule) &&
    existsSync(vendorModule);

  checks.push({
    id: "cloud-or-hardware-custody",
    ok: !productionMode || awsOk || vendorPkcs11 || allowSoftHsmProd,
    detail: awsOk
      ? "AWS/LocalStack KMS configured"
      : vendorPkcs11
        ? `Vendor PKCS#11 module ${vendorModule}`
        : allowSoftHsmProd
          ? "SoftHSM explicitly allowed via PQC_ALLOW_SOFTHSM_PRODUCTION (lab only)"
          : productionMode
            ? "Need AWS KMS (PQC_CLOUD_KMS_*) or non-SoftHSM PKCS11_MODULE"
            : "Skipped (not in production mode)",
  });

  checks.push({
    id: "no-mock-cloud-in-production",
    ok: !productionMode || backend !== "mock" || allowSoftHsmProd,
    detail:
      productionMode && backend === "mock"
        ? "PQC_CLOUD_KMS_PROVIDER=mock is not production-usable"
        : `backend=${backend}`,
  });

  let custodyPath: ProductionCustodyReport["custodyPath"] = "none";
  if (awsOk) custodyPath = "aws-kms";
  else if (vendorPkcs11) custodyPath = "vendor-pkcs11";
  else if (soft.available) custodyPath = "softhsm-fixture";
  else custodyPath = "local-sealed";

  if (custodyPath === "softhsm-fixture") {
    notes.push(
      "SoftHSM is a software PKCS#11 fixture — not hardware validated or FIPS token certification.",
    );
  }
  if (aws.endpoint) {
    notes.push(
      "Custom KMS endpoint set — suitable for LocalStack soak; verify real AWS for customer production.",
    );
  }

  const ready = checks.every((c) => c.ok);
  return {
    productionMode,
    ready,
    certifiedClaimAllowed: false,
    checks,
    custodyPath,
    notes,
  };
}

export function requireProductionCustody() {
  const report = assertProductionCustody();
  if (report.productionMode && !report.ready) {
    const failed = report.checks.filter((c) => !c.ok).map((c) => c.id);
    throw new Error(
      `Production custody checks failed: ${failed.join(", ")}. See docs/pilot/production-custody.md`,
    );
  }
  return report;
}
