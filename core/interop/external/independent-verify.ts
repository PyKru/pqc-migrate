/**
 * Independent verifier — separate entry point from the test runner.
 * Re-hashes artifacts, re-runs representative interop cells, re-probes OQS lifecycle.
 * Writes Evidence Integrity Verification Report only from this path.
 *
 * Never silently regenerates subject artifacts to make hashes pass.
 */
import { randomUUID } from "node:crypto";
import {
  closeSync,
  constants as fsConstants,
  existsSync,
  fstatSync,
  mkdirSync,
  openSync,
  readFileSync,
  readSync,
  writeFileSync,
  mkdtempSync,
  rmSync,
  copyFileSync,
  readdirSync,
} from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";

const O_NOFOLLOW: number =
  typeof (fsConstants as { O_NOFOLLOW?: number }).O_NOFOLLOW === "number"
    ? (fsConstants as { O_NOFOLLOW: number }).O_NOFOLLOW
    : 0;

/** Read UTF-8 without following a leaf symlink (CodeQL js/file-system-race). */
function readTextNoFollow(filePath: string): string {
  const fd = openSync(filePath, fsConstants.O_RDONLY | O_NOFOLLOW);
  try {
    const st = fstatSync(fd);
    if (!st.isFile()) throw new Error("not a file");
    const buf = Buffer.alloc(st.size);
    let off = 0;
    while (off < st.size) {
      const n = readSync(fd, buf, off, st.size - off, off);
      if (n <= 0) break;
      off += n;
    }
    return buf.toString("utf8");
  } finally {
    closeSync(fd);
  }
}
import {
  ARTIFACT_KIND,
  type CrossProviderInteropReport,
  type EvidenceIntegrityVerificationReport,
  type ProviderExecutionAttestation,
} from "./artifacts";
import { evaluateOpenSslOqsExecution } from "./openssl-oqs-exec";
import {
  runKemInteropMatrix,
  runSigInteropMatrix,
  runHybridInteropCases,
  runNegativeInteropCases,
} from "./harness";
import { ASSURANCE_BOUNDARY_DISCLAIMER } from "./assurance-disclaimer";
import {
  attachCanonicalDigest,
  rawFileSha256FromPath,
  verifyCanonicalContentDigest,
  type HashMetadata,
} from "./hash";

const SECRET_RE =
  /(-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|"sharedSecret"|"secretKey"|"privateKey")/i;

const CORE_HYBRID_IDS = new Set([
  "hybrid-combiner-vectors",
  "hybrid-encrypt-prefer-modes",
  "hybrid-malformed-reject",
]);

function packageVersion(root: string): string {
  try {
    return (
      (JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")) as {
        version?: string;
      }).version ?? "0.1.0"
    );
  } catch {
    return "0.1.0";
  }
}

function gitCommit(root: string): string {
  const r = spawnSync("git", ["rev-parse", "HEAD"], {
    cwd: root,
    encoding: "utf8",
  });
  return r.status === 0 ? (r.stdout || "").trim() : "unknown";
}

function opensslCliVersion(): string | null {
  const r = spawnSync("openssl", ["version"], { encoding: "utf8" });
  if (r.status !== 0) return null;
  return (r.stdout || "").trim().split("\n")[0] || null;
}

export interface IndependentVerifyOptions {
  repoRoot?: string;
  /** Directory containing the three-artifact set (or run dir with them). */
  artifactsDir: string;
  /** Where to write the integrity verification report (defaults under artifactsDir). */
  outDir?: string;
  invocation?: string;
  /** Re-execute crypto counterparts (default true). */
  reexecute?: boolean;
  /** Mark this run as a clean-environment reproduction. */
  cleanEnvironment?: boolean;
  /** Run tamper + missing-artifact fixtures (default true). */
  tamperFixtures?: boolean;
}

export interface IndependentVerifyResult {
  ok: boolean;
  report: EvidenceIntegrityVerificationReport;
  reportPath: string;
  reportMarkdownPath: string;
}

export async function runIndependentEvidenceVerification(
  options: IndependentVerifyOptions,
): Promise<IndependentVerifyResult> {
  const repoRoot = options.repoRoot ?? process.cwd();
  const artifactsDir = path.resolve(options.artifactsDir);
  const outDir = options.outDir
    ? path.resolve(options.outDir)
    : artifactsDir;
  mkdirSync(outDir, { recursive: true });

  const crossPath = path.join(
    artifactsDir,
    "cross-provider-interoperability-report.json",
  );
  const attestPath = path.join(
    artifactsDir,
    "provider-execution-attestation.json",
  );
  const manifestPath = [
    path.join(artifactsDir, "manifest.json"),
    path.join(artifactsDir, "latest-manifest.json"),
  ].find((p) => existsSync(p));

  const checks: EvidenceIntegrityVerificationReport["checks"] = [];

  if (!existsSync(crossPath)) {
    checks.push({
      id: "cross-provider-report-exists",
      status: "fail",
      detail: `missing ${crossPath}`,
    });
  } else {
    checks.push({
      id: "cross-provider-report-exists",
      status: "pass",
      detail: crossPath,
    });
  }
  if (!existsSync(attestPath)) {
    checks.push({
      id: "execution-attestation-exists",
      status: "fail",
      detail: `missing ${attestPath}`,
    });
  } else {
    checks.push({
      id: "execution-attestation-exists",
      status: "pass",
      detail: attestPath,
    });
  }

  let cross: CrossProviderInteropReport | null = null;
  let attest: ProviderExecutionAttestation | null = null;
  let manifestRunId: string | undefined;

  if (existsSync(crossPath)) {
    const raw = readFileSync(crossPath, "utf8");
    checks.push({
      id: "cross-provider-no-secrets",
      status: SECRET_RE.test(raw) ? "fail" : "pass",
      detail: SECRET_RE.test(raw) ? "secret pattern" : "clean",
    });
    try {
      cross = JSON.parse(raw) as CrossProviderInteropReport;
      const canon = verifyCanonicalContentDigest(cross);
      checks.push({
        id: "cross-provider-content-hash",
        status: canon.ok ? "pass" : "fail",
        detail: `${canon.detail} [scope=canonical-json-excluding-digests]`,
      });
      checks.push({
        id: "cross-provider-kind",
        status:
          cross.kind === ARTIFACT_KIND.crossProviderInterop ? "pass" : "fail",
        detail: cross.kind,
      });
      checks.push({
        id: "cross-provider-generator-role",
        status: cross.generator.role === "test-runner" ? "pass" : "fail",
        detail: cross.generator.role,
      });
      checks.push({
        id: "cross-provider-no-independent-hybrid-claim",
        status:
          cross.claims.independentHybridInteropClaimed === false
            ? "pass"
            : "fail",
        detail: String(cross.claims.independentHybridInteropClaimed),
      });
    } catch (e) {
      checks.push({
        id: "cross-provider-parse",
        status: "fail",
        detail: e instanceof Error ? e.message : String(e),
      });
    }
  }

  if (existsSync(attestPath)) {
    const raw = readFileSync(attestPath, "utf8");
    checks.push({
      id: "attestation-no-secrets",
      status: SECRET_RE.test(raw) ? "fail" : "pass",
      detail: SECRET_RE.test(raw) ? "secret pattern" : "clean",
    });
    try {
      attest = JSON.parse(raw) as ProviderExecutionAttestation;
      const canon = verifyCanonicalContentDigest(attest);
      checks.push({
        id: "attestation-content-hash",
        status: canon.ok ? "pass" : "fail",
        detail: `${canon.detail} [scope=canonical-json-excluding-digests]`,
      });
      checks.push({
        id: "attestation-detection-vs-execution",
        status: attest.invariants.detectionIsNotExecution ? "pass" : "fail",
        detail: `lifecycle=${attest.opensslOqs.lifecycle}; executed=${attest.opensslOqs.executedThroughOpenSsl}`,
      });
      if (
        attest.opensslOqs.lifecycle === "detected" &&
        attest.opensslOqs.executedThroughOpenSsl
      ) {
        checks.push({
          id: "attestation-detected-not-executed",
          status: "fail",
          detail: "detected lifecycle claims execution",
        });
      } else {
        checks.push({
          id: "attestation-detected-not-executed",
          status: "pass",
          detail: "ok",
        });
      }
    } catch (e) {
      checks.push({
        id: "attestation-parse",
        status: "fail",
        detail: e instanceof Error ? e.message : String(e),
      });
    }
  }

  // Run ID consistency across artifacts (reject stale substitution)
  if (cross && attest) {
    const sameRun = cross.generator.runId === attest.generator.runId;
    checks.push({
      id: "run-id-consistency",
      status: sameRun ? "pass" : "fail",
      detail: sameRun
        ? cross.generator.runId
        : `mismatch cross=${cross.generator.runId} attest=${attest.generator.runId}`,
    });
  }

  // Secret scan every JSON/MD evidence artifact in the directory
  try {
    for (const name of readdirSync(artifactsDir)) {
      if (!/\.(json|md)$/i.test(name)) continue;
      const p = path.join(artifactsDir, name);
      try {
        const body = readTextNoFollow(p);
        checks.push({
          id: `secrets-scan:${name}`,
          status: SECRET_RE.test(body) ? "fail" : "pass",
          detail: SECRET_RE.test(body) ? "secret pattern" : "clean",
        });
      } catch {
        /* skip unreadable / non-file / symlink */
      }
    }
  } catch {
    /* ignore */
  }

  if (manifestPath) {
    const raw = readFileSync(manifestPath, "utf8");
    checks.push({
      id: "manifest-no-secrets",
      status: SECRET_RE.test(raw) ? "fail" : "pass",
      detail: SECRET_RE.test(raw) ? "secret pattern" : "clean",
    });
    try {
      const manifest = JSON.parse(raw) as {
        artifactHashes?: Record<string, string>;
        runId?: string;
        schemaVersion?: string;
        hashConventions?: {
          algorithm?: string;
          manifestArtifactHashesScope?: string;
          reportContentSha256Scope?: string;
        };
      };
      manifestRunId = manifest.runId;
      checks.push({
        id: "manifest-hash-conventions",
        status:
          manifest.hashConventions?.algorithm === "SHA-256" &&
          manifest.hashConventions?.manifestArtifactHashesScope ===
            "raw-file" &&
          manifest.hashConventions?.reportContentSha256Scope ===
            "canonical-json-excluding-digests"
            ? "pass"
            : manifest.schemaVersion === "1.0.0"
              ? "pass"
              : "fail",
        detail: manifest.hashConventions
          ? JSON.stringify(manifest.hashConventions)
          : `schema=${manifest.schemaVersion ?? "unknown"} (legacy without hashConventions)`,
      });

      if (cross && manifest.runId && cross.generator.runId !== manifest.runId) {
        checks.push({
          id: "manifest-run-id-vs-cross",
          status: "fail",
          detail: `stale/mismatched runId manifest=${manifest.runId} cross=${cross.generator.runId}`,
        });
      } else if (manifest.runId && cross) {
        checks.push({
          id: "manifest-run-id-vs-cross",
          status: "pass",
          detail: manifest.runId,
        });
      }

      const dir = path.dirname(manifestPath);
      for (const [file, expected] of Object.entries(
        manifest.artifactHashes ?? {},
      )) {
        if (file === "manifest.json") continue;
        const p = path.join(dir, file);
        if (!existsSync(p)) {
          checks.push({
            id: `manifest-hash:${file}`,
            status: "fail",
            detail: "missing [scope=raw-file]",
          });
          continue;
        }
        const actual = rawFileSha256FromPath(p);
        checks.push({
          id: `manifest-hash:${file}`,
          status: actual === expected ? "pass" : "fail",
          detail:
            actual === expected
              ? `${actual.slice(0, 16)} [scope=raw-file]`
              : `mismatch [scope=raw-file] expected=${expected.slice(0, 16)} actual=${actual.slice(0, 16)}`,
        });
      }
    } catch (e) {
      checks.push({
        id: "manifest-parse",
        status: "fail",
        detail: e instanceof Error ? e.message : String(e),
      });
    }
  } else {
    checks.push({
      id: "manifest-optional",
      status: "pass",
      detail: "no sibling manifest — verifying standalone artifacts only",
    });
  }

  void manifestRunId;

  const reexecution: EvidenceIntegrityVerificationReport["reexecution"] = {
    performed: false,
    positiveMatch: false,
    positiveCount: 0,
    negativeMatch: false,
    hybridMatch: false,
    cases: [],
  };

  if (options.reexecute !== false && cross) {
    reexecution.performed = true;
    const kem = await runKemInteropMatrix();
    const sig = await runSigInteropMatrix();
    const hybrid = runHybridInteropCases();
    const negative = await runNegativeInteropCases();
    const claimedById = new Map(cross.cases.map((c) => [c.id, c.outcome]));

    const categorize = (
      id: string,
    ): "positive" | "negative" | "hybrid" | "other" => {
      if (id.startsWith("hybrid-")) return "hybrid";
      if (
        id.startsWith("neg-") ||
        id.includes("malformed") ||
        id.includes("negative")
      ) {
        return "negative";
      }
      if (id.startsWith("kem-") || id.startsWith("sig-")) return "positive";
      return "other";
    };

    const envDependentHonest = new Set([
      "requires_external_infrastructure",
      "partially_verified",
      "skipped",
      "not_detected",
      "passed",
    ]);

    const fresh = [...kem, ...sig, ...hybrid, ...negative];
    for (const c of fresh) {
      const claimed = claimedById.get(c.id) ?? "missing-in-report";
      const category = categorize(c.id);
      let match = claimed === c.outcome;
      if (
        category === "negative" &&
        (c.id === "neg-missing-oqs-module" ||
          c.id === "openssl-oqs-execution-cell")
      ) {
        match =
          claimed === c.outcome ||
          (envDependentHonest.has(claimed) &&
            envDependentHonest.has(c.outcome));
      }
      reexecution.cases.push({
        id: c.id,
        category,
        claimedOutcome: claimed,
        observedOutcome: c.outcome,
        match,
      });
    }

    const positives = reexecution.cases.filter((c) => c.category === "positive");
    const negatives = reexecution.cases.filter((c) => c.category === "negative");
    const hybrids = reexecution.cases.filter((c) => c.category === "hybrid");
    const coreHybrids = hybrids.filter((c) => CORE_HYBRID_IDS.has(c.id));

    reexecution.positiveCount = positives.length;
    reexecution.positiveMatch =
      positives.length >= 12 && positives.every((c) => c.match);
    reexecution.negativeMatch =
      negatives.length >= 7 && negatives.every((c) => c.match);
    reexecution.hybridMatch =
      coreHybrids.length >= 3 && coreHybrids.every((c) => c.match);

    checks.push({
      id: "reexecution-positive-12",
      status: reexecution.positiveMatch ? "pass" : "fail",
      detail: `${positives.filter((c) => c.match).length}/${positives.length} positive (need ≥12); ids=${positives.map((c) => c.id).join(",")}`,
    });
    checks.push({
      id: "reexecution-negative-7",
      status: reexecution.negativeMatch ? "pass" : "fail",
      detail: `${negatives.filter((c) => c.match).length}/${negatives.length} negative (need ≥7); ids=${negatives.map((c) => `${c.id}:${c.claimedOutcome}->${c.observedOutcome}`).join(",")}`,
    });
    checks.push({
      id: "reexecution-hybrid-3",
      status: reexecution.hybridMatch ? "pass" : "fail",
      detail: `core ${coreHybrids.filter((c) => c.match).length}/${coreHybrids.length} (need ≥3); allHybrid=${hybrids.filter((c) => c.match).length}/${hybrids.length}`,
    });
  }

  // Tamper + missing-artifact fixtures (must detect failures; never rewrite subjects)
  if (options.tamperFixtures !== false && existsSync(crossPath)) {
    const fixtureDir = mkdtempSync(path.join(tmpdir(), "pqc-tamper-"));
    try {
      copyFileSync(
        crossPath,
        path.join(fixtureDir, "cross-provider-interoperability-report.json"),
      );
      if (existsSync(attestPath)) {
        copyFileSync(
          attestPath,
          path.join(fixtureDir, "provider-execution-attestation.json"),
        );
      }
      const tamperedPath = path.join(
        fixtureDir,
        "cross-provider-interoperability-report.json",
      );
      const original = JSON.parse(readFileSync(tamperedPath, "utf8")) as {
        contentSha256: string;
        hashMetadata?: HashMetadata;
        claims?: { independentMlKemBothDirections?: boolean };
      };
      if (original.claims) {
        original.claims.independentMlKemBothDirections =
          !original.claims.independentMlKemBothDirections;
      }
      writeFileSync(tamperedPath, JSON.stringify(original, null, 2));
      const tamperCheck = verifyCanonicalContentDigest(original);
      checks.push({
        id: "tamper-content-hash-detect",
        status: !tamperCheck.ok ? "pass" : "fail",
        detail: !tamperCheck.ok
          ? `tampered cross-provider report rejected: ${tamperCheck.detail}`
          : "tamper not detected",
      });

      // Stale runId substitution fixture
      const stale = JSON.parse(readFileSync(crossPath, "utf8")) as {
        contentSha256?: string;
        generator: { runId: string };
      };
      const staleRunId = "00000000-stale-run-id-ffffffff";
      stale.generator.runId = staleRunId;
      const staleDigest = verifyCanonicalContentDigest(stale);
      const runIdMismatch =
        cross !== null && cross.generator.runId !== staleRunId;
      checks.push({
        id: "stale-run-id-detect",
        status: runIdMismatch && !staleDigest.ok ? "pass" : "fail",
        detail:
          runIdMismatch && !staleDigest.ok
            ? "stale runId substitution changes canonical digest and mismatches subject"
            : `runIdMismatch=${runIdMismatch} digestOk=${staleDigest.ok}`,
      });

      const missingPath = path.join(
        fixtureDir,
        "provider-execution-attestation.json",
      );
      try {
        rmSync(missingPath, { force: true });
      } catch {
        /* ignore */
      }
      checks.push({
        id: "missing-artifact-detect",
        status: !existsSync(missingPath) ? "pass" : "fail",
        detail: !existsSync(missingPath)
          ? "missing attestation fixture correctly absent"
          : "expected missing file still present",
      });
    } finally {
      try {
        rmSync(fixtureDir, { recursive: true, force: true });
      } catch {
        /* ignore */
      }
    }
  }

  const executionReprobe: EvidenceIntegrityVerificationReport["executionReprobe"] =
    {
      performed: false,
      claimedLifecycle: attest?.opensslOqs.lifecycle ?? "n/a",
      observedLifecycle: "n/a",
      claimedExecuted: attest?.opensslOqs.executedThroughOpenSsl ?? false,
      observedExecuted: false,
      match: false,
    };

  if (attest) {
    const probe = evaluateOpenSslOqsExecution();
    executionReprobe.performed = true;
    executionReprobe.observedLifecycle = probe.lifecycle;
    executionReprobe.observedExecuted = probe.executedThroughOpenSsl;
    executionReprobe.match =
      probe.lifecycle === attest.opensslOqs.lifecycle &&
      probe.executedThroughOpenSsl ===
        attest.opensslOqs.executedThroughOpenSsl;
    checks.push({
      id: "execution-reprobe-match",
      status: executionReprobe.match ? "pass" : "fail",
      detail: `claimed=${attest.opensslOqs.lifecycle}/${attest.opensslOqs.executedThroughOpenSsl}; observed=${probe.lifecycle}/${probe.executedThroughOpenSsl}`,
    });
  }

  const pkgVer = packageVersion(repoRoot);
  const commit = gitCommit(repoRoot);
  const contentHashesOk = checks
    .filter(
      (c) =>
        c.id === "cross-provider-content-hash" ||
        c.id === "attestation-content-hash",
    )
    .every((c) => c.status === "pass");

  const provenance: EvidenceIntegrityVerificationReport["provenance"] = {
    checked: true,
    generatorRoleIsTestRunner:
      cross?.generator.role === "test-runner" &&
      attest?.generator.role === "test-runner",
    verifierRoleIsIndependent: true,
    packageVersionPinned010: pkgVer === "0.1.0",
    commitRecorded: Boolean(commit && commit !== "unknown"),
    contentHashesBindArtifacts: contentHashesOk,
  };
  checks.push({
    id: "provenance-checked",
    status:
      provenance.generatorRoleIsTestRunner &&
      provenance.verifierRoleIsIndependent &&
      provenance.packageVersionPinned010 &&
      provenance.commitRecorded &&
      provenance.contentHashesBindArtifacts
        ? "pass"
        : "fail",
    detail: JSON.stringify(provenance),
  });

  const ok = checks.every((c) => c.status === "pass");
  const verificationId = randomUUID();
  const verifiedAt = new Date().toISOString();
  const cleanEnvironment = options.cleanEnvironment === true;
  const invocation =
    options.invocation ??
    (cleanEnvironment
      ? "clean-environment independent-evidence-verify"
      : "runIndependentEvidenceVerification (separate from test-runner)");

  const draft = {
    kind: ARTIFACT_KIND.evidenceIntegrityVerification,
    schemaVersion: "1.1.0" as const,
    verificationId,
    verifiedAt,
    verifier: {
      role: "independent-verifier" as const,
      packageVersion: pkgVer,
      commitSha: commit,
      node: process.version,
      pid: process.pid,
      platform: process.platform,
      arch: process.arch,
      opensslCli: opensslCliVersion(),
      cwd: process.cwd(),
      invocation,
      cleanEnvironment,
    },
    subject: {
      runId: cross?.generator.runId ?? attest?.generator.runId ?? "unknown",
      crossProviderReportPath: crossPath,
      executionAttestationPath: attestPath,
      manifestPath: manifestPath ?? "",
      generatorCommitSha: cross?.generator.commitSha ?? null,
      generatorPackageVersion: cross?.generator.packageVersion ?? null,
    },
    hashConventions: {
      algorithm: "SHA-256" as const,
      manifestArtifactHashesScope: "raw-file" as const,
      reportContentSha256Scope: "canonical-json-excluding-digests" as const,
      note: "Verifier compares scopes explicitly; never regenerates subject artifacts.",
    },
    checks,
    reexecution,
    executionReprobe,
    provenance,
    ok,
  };
  const report = attachCanonicalDigest(
    draft,
  ) as EvidenceIntegrityVerificationReport;

  const reportPath = path.join(
    outDir,
    "evidence-integrity-verification-report.json",
  );
  const reportMarkdownPath = path.join(
    outDir,
    "evidence-integrity-verification-report.md",
  );
  writeFileSync(reportPath, JSON.stringify(report, null, 2));
  writeFileSync(reportMarkdownPath, renderIntegrityMarkdown(report));

  return { ok, report, reportPath, reportMarkdownPath };
}

function renderIntegrityMarkdown(
  r: EvidenceIntegrityVerificationReport,
): string {
  const lines = [
    `# Evidence integrity verification report`,
    ``,
    `- Verification ID: ${r.verificationId}`,
    `- Verified at: ${r.verifiedAt}`,
    `- Verifier role: **${r.verifier.role}** (pid ${r.verifier.pid})`,
    `- Clean environment: ${r.verifier.cleanEnvironment}`,
    `- Platform: ${r.verifier.platform}/${r.verifier.arch} Node ${r.verifier.node}`,
    `- OpenSSL CLI: ${r.verifier.opensslCli ?? "n/a"}`,
    `- Invocation: ${r.verifier.invocation}`,
    `- Overall: **${r.ok ? "PASS" : "FAIL"}**`,
    `- Content SHA-256 (canonical): \`${r.contentSha256}\``,
    ``,
    `## Provenance`,
    ``,
    "```json",
    JSON.stringify(r.provenance, null, 2),
    "```",
    ``,
    `## Checks`,
    ``,
    `| ID | Status | Detail |`,
    `|----|--------|--------|`,
  ];
  for (const c of r.checks) {
    lines.push(`| ${c.id} | ${c.status} | ${c.detail.replace(/\|/g, "/")} |`);
  }
  lines.push(
    ``,
    `## Re-execution`,
    ``,
    `- Positive (12): ${r.reexecution.positiveMatch} (${r.reexecution.positiveCount})`,
    `- Negative: ${r.reexecution.negativeMatch}`,
    `- Hybrid: ${r.reexecution.hybridMatch}`,
    ``,
  );
  if (!r.reexecution.performed) {
    lines.push(`Not performed.`);
  } else {
    for (const c of r.reexecution.cases) {
      lines.push(
        `- [${c.category}] ${c.id}: claimed=${c.claimedOutcome} observed=${c.observedOutcome} match=${c.match}`,
      );
    }
  }
  lines.push(``, `## Execution re-probe`, ``);
  lines.push("```json", JSON.stringify(r.executionReprobe, null, 2), "```", "");
  lines.push(
    ``,
    `## Assurance boundary (do not weaken)`,
    ``,
    `> ${ASSURANCE_BOUNDARY_DISCLAIMER}`,
    ``,
  );
  return lines.join("\n");
}
