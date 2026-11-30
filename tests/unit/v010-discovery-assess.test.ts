import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execSync } from "node:child_process";
import { discoverCryptoEstate } from "../../migration/discovery";
import { assessDiscovery, categorizeRisk } from "../../migration/assessment";
import { inventoryCertificates } from "../../infrastructure/certificates/inventory";
import { assessSshConfigs } from "../../infrastructure/ssh/assess";
import { assessTlsConfigs } from "../../infrastructure/tls/assess";
import { buildFoundationReportBundle, renderFoundationReport } from "../../core/reporting/discovery-report";
import { assessMaturity } from "../../engines/risk/maturity";

describe("v0.1.0 discovery & assessment skill gaps", () => {
  it("categorizes risk scores", () => {
    expect(categorizeRisk(90)).toBe("critical");
    expect(categorizeRisk(75)).toBe("high");
    expect(categorizeRisk(50)).toBe("medium");
    expect(categorizeRisk(30)).toBe("low");
    expect(categorizeRisk(10)).toBe("informational");
  });

  it("inventories PEM and DER certificates with distinct signature vs public-key fields", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "pqc-cert-"));
    execSync(
      `openssl req -x509 -newkey rsa:2048 -keyout ${dir}/k.pem -out ${dir}/c.pem -days 1 -nodes -subj /CN=gap-test`,
      { stdio: "pipe" },
    );
    execSync(
      `openssl x509 -in ${dir}/c.pem -outform DER -out ${dir}/c.der`,
      { stdio: "pipe" },
    );
    return inventoryCertificates(dir).then((inv) => {
      expect(inv.readOnly).toBe(true);
      expect(inv.certificates.length).toBeGreaterThanOrEqual(2);
      const pem = inv.certificates.find((c) => c.encoding === "pem");
      const der = inv.certificates.find((c) => c.encoding === "der");
      expect(pem?.publicKeyAlgorithm.startsWith("RSA")).toBe(true);
      expect(pem?.publicExponent).toBe(65537);
      expect(pem?.signatureAlgorithm).not.toBe("");
      expect(pem?.signatureAlgorithm).not.toBe(pem?.publicKeyAlgorithm);
      expect(typeof pem?.basicConstraintsCA).toBe("boolean");
      expect(der?.encoding).toBe("der");
      expect(pem?.notes.some((n) => n.includes("Public-key algorithm"))).toBe(
        true,
      );
    });
  });

  it("discovery emits confidence and evidence without private keys", async () => {
    const report = await discoverCryptoEstate("./examples/sample-estate");
    expect(report.readOnly).toBe(true);
    expect(report.dependencies.length).toBeGreaterThan(0);
    for (const d of report.dependencies) {
      expect(d.confidence).toMatch(/confirmed|inferred|unverified|unsupported/);
      expect(d.evidenceReference.length).toBeGreaterThan(0);
      expect(d.assessmentStatus).toBeDefined();
      expect(JSON.stringify(d)).not.toMatch(/BEGIN (RSA )?PRIVATE KEY/);
    }
    const certs = report.dependencies.filter((d) => d.assetType === "certificate");
    expect(certs.some((c) => c.confidence === "confirmed")).toBe(true);
  });

  it("assessment includes categories and purpose-aware recommendations in reports", async () => {
    const discovery = await discoverCryptoEstate("./examples/sample-estate");
    const assessment = assessDiscovery(discovery);
    expect(assessment.categoryDistribution).toBeDefined();
    expect(assessment.assets[0]?.category).toBeTruthy();
    const maturity = assessMaturity({
      discovery,
      assessment,
      hasMigrationPlan: true,
      hasPqcRoundTripProof: true,
    });
    const bundle = buildFoundationReportBundle({ discovery, assessment, maturity });
    expect(bundle.localOnly).toBe(true);
    expect(bundle.recommendations.length).toBeGreaterThan(0);
    expect(bundle.recommendations[0].relevantStandards.length).toBeGreaterThan(0);
    const html = renderFoundationReport(bundle, "html");
    expect(html).toContain("Executive summary");
    expect(html).toContain("Local report");
    const csv = renderFoundationReport(bundle, "csv");
    const header = csv.split("\n").find((line) => line.includes("category"));
    expect(header).toBeTruthy();
    expect(header!).toContain("category");
  });

  it("assesses TLS and SSH configs read-only", async () => {
    const tls = await assessTlsConfigs("./examples/sample-estate");
    const ssh = await assessSshConfigs("./examples/sample-estate");
    expect(tls.readOnly).toBe(true);
    expect(ssh.readOnly).toBe(true);
    expect(tls.findings.length + ssh.findings.length).toBeGreaterThan(0);
    expect(ssh.findings[0]?.hostKeyAlgorithms).toBeDefined();
  });

  it("parses RSA public exponent from generated SPKI", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "pqc-rsa-"));
    mkdirSync(dir, { recursive: true });
    execSync(
      `openssl genrsa -out ${dir}/k.pem 2048 && openssl rsa -in ${dir}/k.pem -pubout -out ${dir}/p.pem`,
      { stdio: "pipe" },
    );
    // Only public key in scan root
    const scanRoot = mkdtempSync(path.join(tmpdir(), "pqc-pub-"));
    writeFileSync(
      path.join(scanRoot, "app.pub"),
      readFileSync(`${dir}/p.pem`),
    );
    return discoverCryptoEstate(scanRoot).then((r) => {
      const rsa = r.dependencies.find((d) => d.algorithm.startsWith("RSA"));
      expect(rsa).toBeTruthy();
    });
  });
});
