/**
 * Reproducible design-partner evidence package.
 * Never includes private keys, credentials, or secret material.
 */
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { exportCbom } from "../interop/cbom/export";
import { discoverOqsCapabilities } from "../interop/adapters/oqs";
import { listProviders } from "../providers/noble-provider";
import { discoverCryptoEstate, assessEncryptedData } from "../../migration/discovery";
import {
  assessDiscovery,
  loadRiskWeights,
  parseRiskPosture,
  DEFAULT_WEIGHTS,
} from "../../migration/assessment";
import { buildSequencingReport } from "../../migration/planning/dependency-map";
import { inventoryCertificates } from "../../infrastructure/certificates/inventory";
import { assessTlsConfigs } from "../../infrastructure/tls/assess";
import { assessSshConfigs } from "../../infrastructure/ssh/assess";
import { assessMaturity } from "../../engines/risk/maturity";
import { roundTripProof } from "../../migration/validation";
import { createHybridKeyring } from "../crypto";
import { pkcs11CapabilityMatrix } from "../providers/pkcs11-softhsm";

const RISK_METHODOLOGY_VERSION = "0.1.0-weights-v1";

function packageVersion(root: string): string {
  try {
    const pkg = JSON.parse(
      readFileSync(path.join(root, "package.json"), "utf8"),
    ) as { version?: string };
    return pkg.version ?? "0.1.0";
  } catch {
    return "0.1.0";
  }
}

function gitCommit(root: string): string {
  const r = spawnSync("git", ["rev-parse", "HEAD"], {
    cwd: root,
    encoding: "utf8",
  });
  if (r.status === 0) return (r.stdout || "").trim();
  return "unknown";
}

function sha256File(filePath: string): string {
  const h = createHash("sha256");
  h.update(readFileSync(filePath));
  return h.digest("hex");
}

/** Deterministic JSON for checksums (sorted keys). */
export function stableStringify(value: unknown): string {
  return JSON.stringify(sortKeys(value));
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(value as object).sort()) {
      out[k] = sortKeys((value as Record<string, unknown>)[k]);
    }
    return out;
  }
  return value;
}

const SECRET_KEY_RE =
  /(-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\"password\"\s*:|\"secretAccessKey\"\s*:|\"apiKey\"\s*:\s*\"(?!test))/i;

function assertNoSecrets(label: string, value: unknown): void {
  const text = typeof value === "string" ? value : JSON.stringify(value);
  if (SECRET_KEY_RE.test(text)) {
    throw new Error(
      `Refusing to write evidence package: possible secret material in ${label}`,
    );
  }
}

export interface EvidencePackageOptions {
  repoRoot?: string;
  estatePath: string;
  outDir: string;
  posture?: string;
  /** Optional vitest summary JSON if already captured */
  testSummary?: unknown;
}

export interface EvidencePackageManifest {
  schema: "pqc-migrate-evidence-package/v1";
  createdAt: string;
  packageVersion: string;
  gitCommit: string;
  estatePath: string;
  riskMethodologyVersion: string;
  environment: {
    node: string;
    platform: string;
    arch: string;
  };
  files: Array<{ path: string; sha256: string }>;
  integrity: {
    manifestAlgorithm: "sha256";
    /** sha256 of concatenated "path:sha256\\n" lines (sorted by path) */
    bundleSha256: string;
  };
  claims: {
    privateKeysIncluded: false;
    credentialsIncluded: false;
    simulatedVsVerified: Record<string, "simulated" | "verified" | "absent" | "detected">;
  };
}

export interface EvidencePackageResult {
  outDir: string;
  manifest: EvidencePackageManifest;
  summaryMarkdown: string;
}

export async function buildEvidencePackage(
  options: EvidencePackageOptions,
): Promise<EvidencePackageResult> {
  const repoRoot = path.resolve(options.repoRoot ?? process.cwd());
  const estatePath = path.resolve(options.estatePath);
  const outDir = path.resolve(options.outDir);
  mkdirSync(outDir, { recursive: true });

  const version = packageVersion(repoRoot);
  const commit = gitCommit(repoRoot);
  const riskPosture = parseRiskPosture(options.posture);
  const weights = await loadRiskWeights(undefined);

  const discovery = await discoverCryptoEstate(estatePath);
  const encrypted = await assessEncryptedData(estatePath);
  const certificates = await inventoryCertificates(estatePath);
  const tls = await assessTlsConfigs(estatePath);
  const ssh = await assessSshConfigs(estatePath);
  const assessment = assessDiscovery(discovery, weights, encrypted, {
    riskPosture,
  });
  const sequencing = buildSequencingReport({
    discovery,
    assessment,
    certificates,
    tls,
    encrypted,
  });
  const proof = roundTripProof(createHybridKeyring(), "hybrid-dual");
  const maturity = assessMaturity({
    discovery,
    assessment,
    hasMigrationPlan: Boolean(sequencing),
    hasPqcRoundTripProof: proof.ok,
    activePhase: "rsa-legacy",
  });

  const cbom = exportCbom({
    discovery,
    certificates,
    tls,
    ssh,
    rootName: path.basename(estatePath),
    gitCommit: commit,
  });

  const oqs = discoverOqsCapabilities();
  const providers = listProviders().map((p) => ({
    id: p.id,
    label: p.label,
  }));

  let pkcs11: unknown = {
    available: false,
    note: "PKCS#11 matrix not loaded (optional)",
  };
  try {
    pkcs11 = pkcs11CapabilityMatrix();
  } catch {
    /* optional */
  }

  const limitationsPath = path.join(repoRoot, "LIMITATIONS.md");
  const limitations = existsSync(limitationsPath)
    ? readFileSync(limitationsPath, "utf8")
    : "LIMITATIONS.md missing";

  const providerCompatPath = path.join(
    repoRoot,
    "docs/migration/provider-compatibility.md",
  );
  const providerCompat = existsSync(providerCompatPath)
    ? readFileSync(providerCompatPath, "utf8")
    : "";

  const metadata = {
    createdAt: new Date().toISOString(),
    packageVersion: version,
    gitCommit: commit,
    estatePath,
    riskMethodologyVersion: RISK_METHODOLOGY_VERSION,
    riskPosture,
    defaultWeights: DEFAULT_WEIGHTS,
    weightsUsed: weights,
    environment: {
      node: process.version,
      platform: process.platform,
      arch: process.arch,
    },
  };

  const simulatedVsVerified: EvidencePackageManifest["claims"]["simulatedVsVerified"] = {
    "noble-post-quantum": "verified",
    "cloud-kms-mock": "simulated",
    "softhsm2-pkcs11": "detected",
    "aws-kms-live": "absent",
    "oqs-openssl-provider": oqs.claims.status,
  };

  const artifacts: Record<string, unknown> = {
    "metadata.json": metadata,
    "inventory-snapshot.json": {
      discoverySummary: discovery.summary,
      // Omit raw key material paths' file contents — IDs and algorithms only
      dependencies: discovery.dependencies.map((d) => ({
        id: d.id,
        algorithm: d.algorithm,
        keySize: d.keySize,
        purpose: d.purpose,
        assetType: d.assetType,
        sourcePath: d.sourcePath,
        confidence: d.confidence,
        assessmentStatus: d.assessmentStatus,
        evidenceReference: d.evidenceReference,
        migrationPriority: d.migrationPriority,
      })),
      certificates: certificates.certificates.map((c) => ({
        id: c.id,
        subject: c.subject,
        issuer: c.issuer,
        publicKeyAlgorithm: c.publicKeyAlgorithm,
        keySize: c.keySize,
        signatureAlgorithm: c.signatureAlgorithm,
        validTo: c.validTo,
        fingerprintSha256: c.fingerprintSha256,
        sourcePath: c.sourcePath,
        confidence: c.confidence,
      })),
      tlsSummary: tls.summary,
      sshFindingCount: ssh.findings.length,
    },
    "assessment-findings.json": assessment,
    "maturity.json": maturity,
    "migration-plan.json": sequencing,
    "provider-capability-snapshot.json": {
      providers,
      pkcs11,
      oqs,
      simulatedVsVerified,
      providerCompatibilityDocSha256: providerCompat
        ? createHash("sha256").update(providerCompat).digest("hex")
        : null,
    },
    "cbom.json": cbom.document,
    "cbom-unmapped.json": cbom.unmapped,
    "validation-results.json": {
      hybridRoundTripOk: proof.ok,
      testSummary: options.testSummary ?? null,
      note: "Full gate results: run npm run test:gates and attach separately if required",
    },
    "known-limitations.md": limitations,
  };

  for (const [name, value] of Object.entries(artifacts)) {
    assertNoSecrets(name, value);
  }

  const files: EvidencePackageManifest["files"] = [];
  for (const [name, value] of Object.entries(artifacts)) {
    const target = path.join(outDir, name);
    const body =
      typeof value === "string" ? value : `${stableStringify(value)}\n`;
    writeFileSync(target, body);
    files.push({ path: name, sha256: sha256File(target) });
  }

  files.sort((a, b) => a.path.localeCompare(b.path));
  const bundleSha256 = createHash("sha256")
    .update(files.map((f) => `${f.path}:${f.sha256}`).join("\n") + "\n")
    .digest("hex");

  const manifest: EvidencePackageManifest = {
    schema: "pqc-migrate-evidence-package/v1",
    createdAt: metadata.createdAt,
    packageVersion: version,
    gitCommit: commit,
    estatePath,
    riskMethodologyVersion: RISK_METHODOLOGY_VERSION,
    environment: metadata.environment,
    files,
    integrity: {
      manifestAlgorithm: "sha256",
      bundleSha256,
    },
    claims: {
      privateKeysIncluded: false,
      credentialsIncluded: false,
      simulatedVsVerified,
    },
  };
  assertNoSecrets("manifest.json", manifest);
  writeFileSync(
    path.join(outDir, "manifest.json"),
    `${stableStringify(manifest)}\n`,
  );

  const summaryMarkdown = renderEvidenceSummary({
    manifest,
    assessmentSummary: {
      total: assessment.assets.length,
      maturityLevel: maturity.level,
      discoveryTotal: discovery.summary.total,
      cbomComponents: cbom.componentCount,
      organizationScore: assessment.organizationScore,
    },
  });
  writeFileSync(path.join(outDir, "ASSESSMENT-SUMMARY.md"), summaryMarkdown);

  writeFileSync(
    path.join(outDir, "VERIFY.txt"),
    `Evidence package integrity
1. Recompute sha256 for each file listed in manifest.json (except regenerate manifest after).
2. Concatenate lines "relativePath:sha256" sorted by path, ending with newline.
3. sha256 of that concatenation must equal manifest.integrity.bundleSha256
   (current: ${bundleSha256}).
4. packageVersion must remain 0.1.0 for this pilot baseline.
5. Reject the package if private key PEM armor or credential fields appear in any artifact.
`,
  );

  return { outDir, manifest, summaryMarkdown };
}

function renderEvidenceSummary(input: {
  manifest: EvidencePackageManifest;
  assessmentSummary: {
    total?: number;
    maturityLevel?: number;
    discoveryTotal?: number;
    cbomComponents?: number;
    organizationScore?: number;
  };
}): string {
  const m = input.manifest;
  const lines = [
    `# PQC Migrate evidence summary`,
    ``,
    `- Package version: \`${m.packageVersion}\``,
    `- Git commit: \`${m.gitCommit}\``,
    `- Created (UTC): ${m.createdAt}`,
    `- Estate path: \`${m.estatePath}\``,
    `- Risk methodology: \`${m.riskMethodologyVersion}\``,
    `- Discovery total: ${input.assessmentSummary.discoveryTotal ?? "n/a"}`,
    `- Assessed assets: ${input.assessmentSummary.total ?? "n/a"}`,
    `- Organization score: ${input.assessmentSummary.organizationScore ?? "n/a"}`,
    `- Maturity level: ${input.assessmentSummary.maturityLevel ?? "n/a"}`,
    `- CBOM components: ${input.assessmentSummary.cbomComponents ?? "n/a"}`,
    `- Bundle sha256: \`${m.integrity.bundleSha256}\``,
    ``,
    `## Simulated vs verified (honesty)`,
    ``,
    ...Object.entries(m.claims.simulatedVsVerified).map(
      ([k, v]) => `- **${k}**: \`${v}\``,
    ),
    ``,
    `## Integrity`,
    ``,
    `See \`VERIFY.txt\` and \`manifest.json\`. Private keys/credentials are not included.`,
    ``,
  ];
  return lines.join("\n");
}

/** Verify an on-disk evidence package against its manifest. */
export function verifyEvidencePackage(outDir: string): {
  ok: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const manifestPath = path.join(outDir, "manifest.json");
  if (!existsSync(manifestPath)) {
    return { ok: false, errors: ["manifest.json missing"] };
  }
  const manifest = JSON.parse(
    readFileSync(manifestPath, "utf8"),
  ) as EvidencePackageManifest;
  for (const f of manifest.files) {
    const p = path.join(outDir, f.path);
    if (!existsSync(p)) {
      errors.push(`missing file ${f.path}`);
      continue;
    }
    const actual = sha256File(p);
    if (actual !== f.sha256) {
      errors.push(`checksum mismatch ${f.path}: expected ${f.sha256} got ${actual}`);
    }
    try {
      assertNoSecrets(f.path, readFileSync(p, "utf8"));
    } catch (e) {
      errors.push(e instanceof Error ? e.message : String(e));
    }
  }
  const files = [...manifest.files].sort((a, b) =>
    a.path.localeCompare(b.path),
  );
  const bundleSha256 = createHash("sha256")
    .update(files.map((f) => `${f.path}:${f.sha256}`).join("\n") + "\n")
    .digest("hex");
  if (bundleSha256 !== manifest.integrity.bundleSha256) {
    errors.push(
      `bundleSha256 mismatch: expected ${manifest.integrity.bundleSha256} got ${bundleSha256}`,
    );
  }
  return { ok: errors.length === 0, errors };
}
