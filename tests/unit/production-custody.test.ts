import { describe, expect, it, afterEach } from "vitest";
import {
  assertProductionCustody,
  requireProductionCustody,
} from "../../core/providers/production-custody";

describe("production custody go/no-go", () => {
  const keys = [
    "PQC_PRODUCTION",
    "PQC_KMS_MASTER_KEY",
    "PQC_CLOUD_KMS_PROVIDER",
    "PQC_CLOUD_KMS_KEY_ID",
    "PQC_CLOUD_KMS_ACCESS_KEY_ID",
    "PQC_CLOUD_KMS_SECRET_ACCESS_KEY",
    "PQC_CLOUD_KMS_ENDPOINT",
    "PQC_ALLOW_SOFTHSM_PRODUCTION",
    "PKCS11_MODULE",
  ];
  const prev: Record<string, string | undefined> = {};

  afterEach(() => {
    for (const k of keys) {
      if (prev[k] === undefined) delete process.env[k];
      else process.env[k] = prev[k];
      delete prev[k];
    }
  });

  function snap() {
    for (const k of keys) prev[k] = process.env[k];
  }

  it("is ready when production mode is off", () => {
    snap();
    delete process.env.PQC_PRODUCTION;
    const r = assertProductionCustody();
    expect(r.productionMode).toBe(false);
    expect(r.ready).toBe(true);
    expect(r.certifiedClaimAllowed).toBe(false);
  });

  it("fails production mode with mock cloud and default master", () => {
    snap();
    process.env.PQC_PRODUCTION = "1";
    process.env.PQC_CLOUD_KMS_PROVIDER = "mock";
    delete process.env.PQC_KMS_MASTER_KEY;
    delete process.env.PQC_ALLOW_SOFTHSM_PRODUCTION;
    const r = assertProductionCustody();
    expect(r.productionMode).toBe(true);
    expect(r.ready).toBe(false);
    expect(() => requireProductionCustody()).toThrow(/Production custody/);
  });

  it("passes production mode with AWS KMS config and strong master", () => {
    snap();
    process.env.PQC_PRODUCTION = "1";
    process.env.PQC_KMS_MASTER_KEY = "x".repeat(40);
    process.env.PQC_CLOUD_KMS_PROVIDER = "aws";
    process.env.PQC_CLOUD_KMS_KEY_ID = "alias/pqc";
    process.env.PQC_CLOUD_KMS_ACCESS_KEY_ID = "AKIATEST";
    process.env.PQC_CLOUD_KMS_SECRET_ACCESS_KEY = "secret";
    const r = assertProductionCustody();
    expect(r.ready).toBe(true);
    expect(r.custodyPath).toBe("aws-kms");
    expect(r.certifiedClaimAllowed).toBe(false);
  });
});
