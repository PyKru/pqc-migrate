import { describe, expect, it } from "vitest";
import path from "node:path";
import { discoverCryptoEstate } from "../../migration/discovery";
import { runPqcSelfTests } from "../../core/crypto/self-tests";
import { runOfficialStyleKats } from "../../core/crypto/kats";
import {
  buildCompatibilityMatrix,
  INTEGRATION_ADAPTERS,
} from "../../core/compatibility";
import { planTargetMigration } from "../../migration/workflows/targets";
import { runValidationSuite } from "../../migration/validation/suite";
import { loadPolicyPack, listPolicyPacks } from "../../core/policy-engine/packs";
import {
  classifyRsaUsage,
  migrateDirectRsaData,
} from "../../migration/execution/direct-rsa";
import { inspectCertificateChain } from "../../infrastructure/certificates/chain";
import { summarizeTlsVersions } from "../../infrastructure/tls/versions";
import { assessTlsConfigs } from "../../infrastructure/tls/assess";
import { can, assertCan, DEMO_PRINCIPALS } from "../../core/rbac";
import { buildProviderStandardsRegistry } from "../../core/algorithm-registry/provider-status";
import { auditEvent, getAuditTrail } from "../../core/audit/log";
import { readFileSync, existsSync } from "node:fs";

describe("skill partials completion suite", () => {
  it("discovery covers expanded asset purposes", async () => {
    const report = await discoverCryptoEstate(
      path.resolve("examples/sample-estate"),
    );
    expect(report.dependencies[0]?.assetType).toBeDefined();
    expect(report.summary).toHaveProperty("codeSigning");
    expect(report.summary).toHaveProperty("database");
  });

  it("PQC self-tests and KATs pass", () => {
    expect(runPqcSelfTests().passed).toBe(true);
    expect(runOfficialStyleKats().passed).toBe(true);
  });

  it("compatibility matrix and adapters exist", () => {
    const matrix = buildCompatibilityMatrix();
    expect(matrix.length).toBeGreaterThan(10);
    expect(INTEGRATION_ADAPTERS.some((a) => a.id === "c-ffi-headers")).toBe(true);
  });

  it("migration target workflows plan without mutation by default", () => {
    const plan = planTargetMigration("database-tde");
    expect(plan.dryRun).toBe(true);
    expect(plan.preservesOriginal).toBe(true);
    expect(plan.stages).toContain("legacy-retirement");
  });

  it("validation suite passes", async () => {
    const report = await runValidationSuite();
    expect(report.passed).toBe(true);
  }, 60_000);

  it("policy packs load", () => {
    expect(listPolicyPacks().length).toBe(5);
    expect(loadPolicyPack("finance-strict").certificatePolicy.autoReplace).toBe(
      false,
    );
  });

  it("direct RSA workflow retains recoverability", () => {
    const cls = classifyRsaUsage({ hasNestedSymmetric: true });
    expect(cls.canMigrateWithMlKemAlone).toBe(false);
    const mig = migrateDirectRsaData({
      plaintext: "direct-rsa-secret",
      authorize: true,
      dryRun: false,
    });
    expect(mig.restore().matchesCheckpoint).toBe(true);
    expect(mig.proveOriginalPrivateKeyWorks()).toBe(true);
  });

  it("certificate chain + TLS version helpers work", async () => {
    const pem = readFileSync(
      path.resolve("examples/sample-estate/certs/api.crt"),
      "utf8",
    );
    const chain = inspectCertificateChain(pem);
    expect(chain.depth).toBeGreaterThanOrEqual(1);
    const tls = await assessTlsConfigs(path.resolve("examples/sample-estate"));
    const versions = summarizeTlsVersions(tls.findings);
    expect(Array.isArray(versions)).toBe(true);
  });

  it("RBAC denies viewer execute", () => {
    const viewer = DEMO_PRINCIPALS.find((p) => p.role === "viewer")!;
    expect(can(viewer, "discover")).toBe(true);
    expect(() => assertCan(viewer, "migration.execute")).toThrow(/RBAC/);
  });

  it("standards registry and audit trail function", () => {
    const reg = buildProviderStandardsRegistry();
    expect(reg.length).toBeGreaterThan(5);
    auditEvent({
      action: "test",
      dryRun: true,
      authorized: false,
      detail: "unit",
    });
    expect(getAuditTrail(1)[0]?.action).toBe("test");
  });

  it("architecture/product docs exist", () => {
    for (const rel of [
      "docs/design/architecture.md",
      "docs/getting-started/api-reference.md",
      "docs/design/PRODUCTS.md",
      "docs/design/VISION-CHECKLIST.md",
      "integrations/c/pqc_migrate.h",
      "integrations/openssl/README.md",
      "integrations/windows/README.md",
      "integrations/idp/README.md",
    ]) {
      expect(existsSync(path.resolve(rel))).toBe(true);
    }
  });
});
