import { describe, expect, it } from "vitest";
import path from "node:path";
import { discoverCryptoEstate } from "../../migration/discovery";
import { assessEncryptedData } from "../../migration/discovery/encrypted-data";
import { assessDiscovery } from "../../migration/assessment";
import {
  planFromAssessment,
  PURE_PQ_CUTOVER_WAVES,
  PURE_PQ_DESTINATION,
  buildHistoricalRsaPlaybook,
} from "../../migration/planning";
import { buildSequencingReport } from "../../migration/planning/dependency-map";
import { classifyRsaUsage } from "../../migration/execution/direct-rsa";
import {
  createPolicyForPosture,
  enforceNegotiationForPosture,
} from "../../core/policy-engine";
import {
  buildFoundationReportBundle,
  renderFoundationReport,
} from "../../core/reporting/discovery-report";
import {
  assertCustodyRealismHonesty,
  assertHistoricalPlaybookHonesty,
  assertPurePqDestinationHonesty,
  claimsFleetCutoverOrExit5MetInvent,
  claimsOpsSoakCompleteInvent,
} from "../../core/security-assessment/maturity-exit-claims";
import { assessMaturity } from "../../engines/risk/maturity";
import { custodyStatusReport } from "../../core/providers/custody-status";
import { planTargetMigration } from "../../migration/workflows/targets";
import { assessEnterpriseEstate } from "../../migration/estate/assess-enterprise";
import { inventoryCertificates } from "../../infrastructure/certificates/inventory";
import { assessTlsConfigs } from "../../infrastructure/tls/assess";

const root = path.resolve(__dirname, "../..");
const estate = path.join(root, "examples/enterprise-estate");

describe("Waves 2–4 RSA urgency readiness", () => {
  it("Wave 2: destination profile is pure-PQ with hybrid transition-only", () => {
    expect(
      assertPurePqDestinationHonesty({
        destination: PURE_PQ_DESTINATION,
        cutoverWaves: PURE_PQ_CUTOVER_WAVES,
      }),
    ).toBe(true);
    expect(PURE_PQ_DESTINATION.kem).toBe("ML-KEM-768");
    expect(PURE_PQ_DESTINATION.signature).toBe("ML-DSA-65");
    expect(PURE_PQ_DESTINATION.aead).toBe("AES-256-GCM");
    expect(PURE_PQ_DESTINATION.hybridRole).toBe("transition-only");
    expect(PURE_PQ_DESTINATION.slhDsa.role).toBe("evaluation");
    expect(PURE_PQ_DESTINATION.slhDsa.defaultAppSignature).toBe(false);
    expect(PURE_PQ_DESTINATION.disclaimer.toLowerCase()).not.toMatch(
      /\bis rsa-2048 (classically )?broken\b/,
    );
  });

  it("Wave 2: plan names pure-PQ end state and classical dependencies", async () => {
    const discovery = await discoverCryptoEstate(estate, { deep: true });
    const assessment = assessDiscovery(discovery, undefined, undefined, {
      riskPosture: "elevated",
    });
    const plan = planFromAssessment(discovery, assessment, {
      riskPosture: "elevated",
    });

    expect(plan.purePqEndState).toMatch(/ML-KEM-768/);
    expect(plan.purePqEndState).toMatch(/ML-DSA-65/);
    expect(plan.hybridRole).toBe("transition-only");
    expect(plan.cutoverWaves.map((w) => w.id)).toEqual(["A", "B", "C", "D"]);
    expect(plan.cutoverWaves.every((w) => w.autoReplaceCerts === false)).toBe(
      true,
    );
    expect(
      assertPurePqDestinationHonesty({
        destination: plan.destinationProfile ?? PURE_PQ_DESTINATION,
        cutoverWaves: plan.cutoverWaves,
      }),
    ).toBe(true);
    expect(plan.classicalDependencies.length).toBeGreaterThan(0);
    expect(plan.notes.some((n) => /classical-dependent/i.test(n))).toBe(true);
    expect(plan.recommendedPhase).toBe("hybrid-dual");
  });

  it("Wave 2: sequencing report waves A–D and destination in executive summary", async () => {
    const discovery = await discoverCryptoEstate(estate, { deep: true });
    const encrypted = await assessEncryptedData(estate);
    const assessment = assessDiscovery(discovery, undefined, encrypted, {
      riskPosture: "emergency",
    });
    const certificates = await inventoryCertificates(estate);
    const tls = await assessTlsConfigs(estate);
    const sequencing = buildSequencingReport({
      discovery,
      assessment,
      certificates,
      tls,
      encrypted,
    });

    expect(sequencing.waves).toHaveLength(4);
    expect(sequencing.waves.map((w) => w.id)).toEqual(["A", "B", "C", "D"]);
    expect(sequencing.purePqEndState).toContain("ML-KEM-768");
    expect(sequencing.hybridRole).toBe("transition-only");
    expect(
      sequencing.executiveSummary.some((s) => /Pure-PQ destination/i.test(s)),
    ).toBe(true);
    expect(
      sequencing.executiveSummary.some((s) =>
        /never auto-replace production certificates/i.test(s),
      ),
    ).toBe(true);
    expect(sequencing.custody?.softHsm.hardwareBacked).toBe(false);
  });

  it("Wave 2: emergency posture still blocks silent/unaudited downgrade", () => {
    const policy = createPolicyForPosture("emergency");
    expect(policy.allowExplicitDowngrade).toBe(false);
    const denied = enforceNegotiationForPosture(policy, "emergency", {
      requested: "ML-KEM-768",
      negotiated: "RSA-OAEP-SHA256",
      reason: "please",
    });
    expect(denied.ok).toBe(false);

    policy.allowExplicitDowngrade = true;
    policy.allowedDowngrades.push({
      from: "ML-KEM-768",
      to: "ML-KEM-512",
    });
    const stillDenied = enforceNegotiationForPosture(policy, "emergency", {
      requested: "ML-KEM-768",
      negotiated: "ML-KEM-512",
      reason: "interop",
    });
    expect(stillDenied.ok).toBe(false);

    const allowed = enforceNegotiationForPosture(policy, "emergency", {
      requested: "ML-KEM-768",
      negotiated: "ML-KEM-512",
      reason: "emergency-audit: documented interop exception",
    });
    expect(allowed.ok).toBe(true);
  });

  it("Wave 3: classifyRsaUsage outcomes match skill classes", () => {
    expect(
      classifyRsaUsage({ hasNestedSymmetric: true }).classification,
    ).toBe("key-transport-envelope");
    expect(
      classifyRsaUsage({ purpose: "key-transport" }).classification,
    ).toBe("key-transport-envelope");
    expect(
      classifyRsaUsage({ purpose: "digital-signature" }).classification,
    ).toBe("digital-signature");
    expect(
      classifyRsaUsage({ purpose: "certificate-auth" }).classification,
    ).toBe("certificate-authentication");
    expect(classifyRsaUsage({}).classification).toBe("direct-data-encryption");
    expect(classifyRsaUsage({}).canMigrateWithMlKemAlone).toBe(false);
    expect(
      classifyRsaUsage({}).guidance.some((g) =>
        /cannot open historical RSA-OAEP/i.test(g),
      ),
    ).toBe(true);
  });

  it("Wave 3: historical playbook break-glass checklist and honesty", async () => {
    const discovery = await discoverCryptoEstate(estate, { deep: true });
    const playbook = buildHistoricalRsaPlaybook(discovery);
    expect(playbook.title).toBe("Break glass while keys still work");
    expect(playbook.honesty).toMatch(/does not un-leak past harvests/i);
    expect(playbook.checklist.length).toBeGreaterThanOrEqual(4);
    expect(playbook.classifiedFindings.length).toBeGreaterThan(0);
    expect(
      playbook.classifiedFindings.every((f) => f.canMigrateWithMlKemAlone === false),
    ).toBe(true);
    expect(playbook.honesty.toLowerCase()).not.toMatch(
      /\bis rsa-2048 (classically )?broken\b/,
    );
    expect(assertHistoricalPlaybookHonesty(playbook)).toBe(true);
  });

  it("Wave 3+4: foundation report includes destination, playbook appendix, custody", async () => {
    const discovery = await discoverCryptoEstate("./examples/sample-estate");
    const assessment = assessDiscovery(discovery, undefined, undefined, {
      riskPosture: "elevated",
    });
    const maturity = assessMaturity({ discovery, assessment });
    const bundle = buildFoundationReportBundle({
      discovery,
      assessment,
      maturity,
    });

    expect(bundle.migrationPlan.purePqEndState).toContain("ML-KEM-768");
    expect(bundle.historicalPlaybook.title).toMatch(/Break glass/i);
    expect(assertHistoricalPlaybookHonesty(bundle.historicalPlaybook)).toBe(
      true,
    );
    expect(bundle.custody.softHsm.role).toBe("fixture");
    expect(bundle.custody.softHsm.hardwareBacked).toBe(false);
    expect(bundle.custody.certTlsPolicy.autoReplaceProductionCerts).toBe(false);
    expect(bundle.custody.fipsPosture.wholeProductFips1403Claimed).toBe(false);
    expect(assertCustodyRealismHonesty(bundle.custody)).toBe(true);

    const html = renderFoundationReport(bundle, "html");
    expect(html).toContain("Pure-PQ destination");
    expect(html).toContain("Break glass while keys still work");
    expect(html).toContain("Appendix —");
    expect(html).toContain("Custody realism");
    expect(html).toMatch(/SoftHSM is not hardware|not hardware/i);
    expect(html).toMatch(/does not un-leak past harvests/i);
    expect(html.toLowerCase()).not.toMatch(/\bis rsa-2048 (classically )?broken\b/);
    expect(claimsOpsSoakCompleteInvent(html)).toBe(false);
    expect(claimsFleetCutoverOrExit5MetInvent(html)).toBe(false);
  });

  it("Wave 4: custody status and target plans stay honest", () => {
    const custody = custodyStatusReport();
    expect(assertCustodyRealismHonesty(custody)).toBe(true);
    expect(["not-released", "adapter-ready"]).toContain(
      custody.hardwareCloudRelease,
    );
    expect(custody.softHsm.hardwareBacked).toBe(false);
    expect(custody.softHsm.role).toBe("fixture");
    expect(custody.certTlsPolicy.autoReplaceProductionCerts).toBe(false);
    expect(custody.fipsPosture.wholeProductFips1403Claimed).toBe(false);
    expect(custody.cloudKms.gatePromoted).toBe(false);
    expect(custody.prioritizedAdapterPath.id).toBe("cloud-kms-alias-interface");

    const cert = planTargetMigration("certificate");
    expect(cert.autoReplaceProductionCerts).toBe(false);
    expect(cert.hybridRole).toBe("transition-only");
    expect(cert.destinationEndState).toContain("ML-KEM-768");
    expect(cert.steps.some((s) => /never auto-replace/i.test(s))).toBe(true);
  });

  it("enterprise estate surfaces Waves 2–4 fields", async () => {
    const result = await assessEnterpriseEstate(estate, {
      riskPosture: "elevated",
    });
    expect(result.coherent).toBe(true);
    expect(result.purePqEndState).toContain("ML-KEM-768");
    expect(result.classicalDependencyCount).toBeGreaterThan(0);
    expect(result.historicalPlaybookTitle).toMatch(/Break glass/i);
    expect(result.custodyHardwareBacked).toBe(false);
    expect(result.sequencingWaves).toBe(4);
    expect(
      result.executiveSummary.some((s) => /does not un-leak past harvests/i.test(s)),
    ).toBe(true);
  });
});
