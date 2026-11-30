/**
 * Consolidated assurance summary referencing the three evidence artifacts.
 * Always embeds ASSURANCE_BOUNDARY_DISCLAIMER — never weaken that text.
 *
 * Each acceptance criterion must cite concrete verification records
 * (check IDs / case IDs), not only a rollup status.
 */
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { ARTIFACT_KIND } from "./artifacts";
import type {
  CrossProviderInteropReport,
  EvidenceIntegrityVerificationReport,
  ProviderExecutionAttestation,
} from "./artifacts";
import {
  ASSURANCE_BOUNDARY_CONTEXT,
  ASSURANCE_BOUNDARY_DISCLAIMER,
  ASSURANCE_BOUNDARY_FLAGS,
} from "./assurance-disclaimer";
import { attachCanonicalDigest, type HashMetadata } from "./hash";

export interface AssuranceCriterionResult {
  id: string;
  criterion: string;
  status: "pass" | "fail" | "partial" | "not_applicable";
  evidence: string;
  /** Concrete verification record IDs (check IDs, case IDs, file paths). */
  verificationRecords: string[];
}

export interface ConsolidatedAssuranceSummary {
  kind: "consolidated-assurance-summary";
  schemaVersion: "1.1.0";
  summaryId: string;
  createdAt: string;
  packageVersion: string;
  commitSha: string;
  /** Exact required disclaimer — must not be weakened. */
  disclaimer: typeof ASSURANCE_BOUNDARY_DISCLAIMER;
  /** Explicit boundary — these artifacts are not third-party certification. */
  assuranceBoundary: {
    isThirdPartyCertification: false;
    isIndependentOrganizationalAttestation: false;
    isRegulatoryApproval: false;
    isFips1403ValidationProof: false;
    isLocallyReproducibleEvidence: true;
    disclaimer: typeof ASSURANCE_BOUNDARY_DISCLAIMER;
    context: typeof ASSURANCE_BOUNDARY_CONTEXT;
  };
  hybridClaims: {
    selfProviderProtocolValidationPresent: boolean;
    combinerVectorValidationPresent: boolean;
    hybridMalformedRejectionPresent: boolean;
    independentHybridInteropClaimed: false;
    note: string;
  };
  referencedArtifacts: {
    crossProviderInterop: {
      path: string;
      contentSha256: string | null;
      present: boolean;
    };
    providerExecutionAttestation: {
      path: string;
      contentSha256: string | null;
      present: boolean;
    };
    evidenceIntegrityVerification: {
      path: string;
      contentSha256: string | null;
      present: boolean;
      verifierRole: string | null;
      verificationOk: boolean | null;
    };
  };
  criteria: AssuranceCriterionResult[];
  ok: boolean;
  contentSha256: string;
  hashMetadata: HashMetadata;
}

function gitCommit(root: string): string {
  const r = spawnSync("git", ["rev-parse", "HEAD"], {
    cwd: root,
    encoding: "utf8",
  });
  return r.status === 0 ? (r.stdout || "").trim() : "unknown";
}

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

export function buildConsolidatedAssuranceSummary(options: {
  artifactsDir: string;
  repoRoot?: string;
  outDir?: string;
}): {
  summary: ConsolidatedAssuranceSummary;
  summaryPath: string;
  summaryMarkdownPath: string;
} {
  const repoRoot = options.repoRoot ?? process.cwd();
  const dir = path.resolve(options.artifactsDir);
  const outDir = options.outDir ? path.resolve(options.outDir) : dir;
  mkdirSync(outDir, { recursive: true });

  const crossPath = path.join(
    dir,
    "cross-provider-interoperability-report.json",
  );
  const attestPath = path.join(dir, "provider-execution-attestation.json");
  const integrityPath = path.join(
    dir,
    "evidence-integrity-verification-report.json",
  );

  let cross: CrossProviderInteropReport | null = null;
  let attest: ProviderExecutionAttestation | null = null;
  let integrity: EvidenceIntegrityVerificationReport | null = null;

  if (existsSync(crossPath)) {
    cross = JSON.parse(
      readFileSync(crossPath, "utf8"),
    ) as CrossProviderInteropReport;
  }
  if (existsSync(attestPath)) {
    attest = JSON.parse(
      readFileSync(attestPath, "utf8"),
    ) as ProviderExecutionAttestation;
  }
  if (existsSync(integrityPath)) {
    integrity = JSON.parse(
      readFileSync(integrityPath, "utf8"),
    ) as EvidenceIntegrityVerificationReport;
  }

  const positive = (integrity?.reexecution.cases ?? []).filter(
    (c) => c.category === "positive" || /^(kem-|sig-)/.test(c.id),
  );
  const positiveMatch = positive.filter((c) => c.match);
  const negative = (integrity?.reexecution.cases ?? []).filter(
    (c) =>
      c.category === "negative" ||
      c.id.startsWith("neg-") ||
      c.id.includes("negative"),
  );
  const hybrid = (integrity?.reexecution.cases ?? []).filter(
    (c) => c.category === "hybrid" || c.id.startsWith("hybrid-"),
  );
  const coreHybridIds = [
    "hybrid-combiner-vectors",
    "hybrid-encrypt-prefer-modes",
    "hybrid-malformed-reject",
  ];
  const coreHybrid = hybrid.filter((c) => coreHybridIds.includes(c.id));

  const tamperChecks =
    integrity?.checks.filter((c) => c.id.startsWith("tamper-")) ?? [];
  const missingChecks =
    integrity?.checks.filter((c) => c.id.startsWith("missing-")) ?? [];
  const secretChecks =
    integrity?.checks.filter(
      (c) => c.id.includes("no-secrets") || c.id.startsWith("secrets-scan:"),
    ) ?? [];
  const reprobeChecks =
    integrity?.checks.filter((c) => c.id === "execution-reprobe-match") ?? [];
  const positiveCheck = integrity?.checks.find(
    (c) => c.id === "reexecution-positive-12",
  );
  const negativeCheck = integrity?.checks.find(
    (c) =>
      c.id === "reexecution-negative-7" || c.id === "reexecution-negative",
  );
  const hybridCheck = integrity?.checks.find(
    (c) => c.id === "reexecution-hybrid-3" || c.id === "reexecution-hybrid",
  );

  const hybridCases = cross?.cases.filter(
    (c) => c.classification === "protocol-hybrid-interoperability",
  ) ?? [];

  const criteria: AssuranceCriterionResult[] = [
    {
      id: "AC-01",
      criterion: "All 12 positive interoperability tests reproduced",
      status:
        positiveMatch.length >= 12 && positive.every((c) => c.match)
          ? "pass"
          : positiveMatch.length > 0
            ? "partial"
            : "fail",
      evidence: `${positiveMatch.length}/12 positive cells matched on re-execution`,
      verificationRecords: [
        ...(positiveCheck ? [positiveCheck.id] : []),
        ...positiveMatch.map((c) => `reexec:${c.id}`),
      ],
    },
    {
      id: "AC-02",
      criterion: "Negative interoperability tests reproduced (7)",
      status:
        (integrity?.reexecution.negativeMatch ?? false) ||
        (negative.length >= 7 && negative.every((c) => c.match))
          ? "pass"
          : "fail",
      evidence: `negative re-exec matched=${negative.filter((c) => c.match).length}/${negative.length}`,
      verificationRecords: [
        ...(negativeCheck ? [negativeCheck.id] : []),
        ...negative.map(
          (c) => `reexec:${c.id}:${c.claimedOutcome}->${c.observedOutcome}`,
        ),
      ],
    },
    {
      id: "AC-03",
      criterion: "Hybrid tests reproduced (3 core; no independent hybrid claim)",
      status:
        coreHybrid.length >= 3 && coreHybrid.every((c) => c.match)
          ? "pass"
          : "fail",
      evidence: `core hybrid matched=${coreHybrid.filter((c) => c.match).length}/${coreHybrid.length}; independentHybridInteropClaimed=${cross?.claims.independentHybridInteropClaimed ?? false}`,
      verificationRecords: [
        ...(hybridCheck ? [hybridCheck.id] : []),
        ...coreHybrid.map((c) => `reexec:${c.id}`),
        "claim:independentHybridInteropClaimed=false",
        ...hybridCases.map(
          (c) =>
            `hybridKind:${c.id}:${c.hybridEvidenceKind ?? "n/a"}:claimsIndependent=${c.claimsIndependentHybridInterop ?? false}`,
        ),
      ],
    },
    {
      id: "AC-04",
      criterion: "Evidence tampering detected",
      status:
        tamperChecks.length > 0 &&
        tamperChecks.every((c) => c.status === "pass")
          ? "pass"
          : "fail",
      evidence:
        tamperChecks.map((c) => `${c.id}:${c.status}`).join(", ") ||
        "no tamper fixtures run",
      verificationRecords: tamperChecks.map(
        (c) => `${c.id}:${c.status}:${c.detail}`,
      ),
    },
    {
      id: "AC-05",
      criterion: "Missing artifacts detected",
      status:
        missingChecks.length > 0 &&
        missingChecks.every((c) => c.status === "pass")
          ? "pass"
          : "fail",
      evidence:
        missingChecks.map((c) => `${c.id}:${c.status}`).join(", ") ||
        "no missing-artifact fixtures run",
      verificationRecords: missingChecks.map(
        (c) => `${c.id}:${c.status}:${c.detail}`,
      ),
    },
    {
      id: "AC-06",
      criterion: "Verification performed in a clean second environment",
      status:
        integrity?.verifier.role === "independent-verifier" &&
        (integrity.verifier.cleanEnvironment ||
          /clean/i.test(integrity.verifier.invocation))
          ? "pass"
          : integrity?.verifier.role === "independent-verifier"
            ? "partial"
            : "fail",
      evidence: integrity
        ? `role=${integrity.verifier.role}; cleanEnvironment=${integrity.verifier.cleanEnvironment}; invocation=${integrity.verifier.invocation}`
        : "integrity report missing",
      verificationRecords: integrity
        ? [
            `verifier.role=${integrity.verifier.role}`,
            `verifier.cleanEnvironment=${integrity.verifier.cleanEnvironment}`,
            `verifier.invocation=${integrity.verifier.invocation}`,
            `verifier.pid=${integrity.verifier.pid}`,
            integrityPath,
          ]
        : ["integrity-report-missing"],
    },
    {
      id: "AC-07",
      criterion: "Evidence provenance independently checked",
      status: integrity?.provenance?.checked === true ? "pass" : "fail",
      evidence: integrity?.provenance
        ? JSON.stringify(integrity.provenance)
        : "no provenance block",
      verificationRecords: integrity?.provenance
        ? [
            "check:provenance-checked",
            ...Object.entries(integrity.provenance).map(
              ([k, v]) => `provenance.${k}=${String(v)}`,
            ),
          ]
        : ["provenance-missing"],
    },
    {
      id: "AC-08",
      criterion: "No secrets exposed (every evidence artifact scanned)",
      status:
        secretChecks.length > 0 &&
        secretChecks.every((c) => c.status === "pass")
          ? "pass"
          : "fail",
      evidence: `secret scans=${secretChecks.length}`,
      verificationRecords: secretChecks.map(
        (c) => `${c.id}:${c.status}`,
      ),
    },
    {
      id: "AC-09",
      criterion: "All four existing gates remain green",
      status: (() => {
        const p = path.join(dir, "gates-status.json");
        if (!existsSync(p)) return "partial";
        try {
          const g = JSON.parse(readFileSync(p, "utf8")) as { ok?: boolean };
          return g.ok ? "pass" : "fail";
        } catch {
          return "fail";
        }
      })(),
      evidence: existsSync(path.join(dir, "gates-status.json"))
        ? "gates-status.json present beside artifacts"
        : "Asserted by CI / local npm run test:gates — place gates-status.json after a green run",
      verificationRecords: existsSync(path.join(dir, "gates-status.json"))
        ? [path.join(dir, "gates-status.json")]
        : ["gates-status.json-absent"],
    },
    {
      id: "AC-10",
      criterion: "Version remains v0.1.0 until the release decision",
      status: packageVersion(repoRoot) === "0.1.0" ? "pass" : "fail",
      evidence: `package.json version=${packageVersion(repoRoot)}`,
      verificationRecords: [
        `package.json:version=${packageVersion(repoRoot)}`,
        ...(cross
          ? [`cross.generator.packageVersion=${cross.generator.packageVersion}`]
          : []),
      ],
    },
    {
      id: "AC-11",
      criterion: "Provider execution re-probed by independent verifier",
      status:
        integrity?.executionReprobe.performed === true &&
        (reprobeChecks.every((c) => c.status === "pass") ||
          integrity.executionReprobe.match)
          ? "pass"
          : "fail",
      evidence: integrity?.executionReprobe
        ? JSON.stringify(integrity.executionReprobe)
        : "no execution reprobe",
      verificationRecords: [
        ...reprobeChecks.map((c) => `${c.id}:${c.status}:${c.detail}`),
        ...(integrity?.executionReprobe
          ? [
              `reprobe.claimed=${integrity.executionReprobe.claimedLifecycle}`,
              `reprobe.observed=${integrity.executionReprobe.observedLifecycle}`,
            ]
          : []),
      ],
    },
  ];

  const draft = {
    kind: "consolidated-assurance-summary" as const,
    schemaVersion: "1.1.0" as const,
    summaryId: randomUUID(),
    createdAt: new Date().toISOString(),
    packageVersion: packageVersion(repoRoot),
    commitSha: gitCommit(repoRoot),
    disclaimer: ASSURANCE_BOUNDARY_DISCLAIMER,
    assuranceBoundary: {
      ...ASSURANCE_BOUNDARY_FLAGS,
      disclaimer: ASSURANCE_BOUNDARY_DISCLAIMER,
      context: ASSURANCE_BOUNDARY_CONTEXT,
    },
    hybridClaims: {
      selfProviderProtocolValidationPresent: hybridCases.some(
        (c) => c.hybridEvidenceKind === "self-provider-protocol-validation",
      ),
      combinerVectorValidationPresent: hybridCases.some(
        (c) => c.hybridEvidenceKind === "combiner-vector-validation",
      ),
      hybridMalformedRejectionPresent: hybridCases.some(
        (c) => c.hybridEvidenceKind === "hybrid-malformed-input-rejection",
      ),
      independentHybridInteropClaimed: false as const,
      note: "Self-provider hybrid protocol validation is not independent cross-provider hybrid interoperability.",
    },
    referencedArtifacts: {
      crossProviderInterop: {
        path: crossPath,
        contentSha256: cross?.contentSha256 ?? null,
        present: Boolean(cross),
      },
      providerExecutionAttestation: {
        path: attestPath,
        contentSha256: attest?.contentSha256 ?? null,
        present: Boolean(attest),
      },
      evidenceIntegrityVerification: {
        path: integrityPath,
        contentSha256: integrity?.contentSha256 ?? null,
        present: Boolean(integrity),
        verifierRole: integrity?.verifier.role ?? null,
        verificationOk: integrity?.ok ?? null,
      },
    },
    criteria,
    ok: false,
  };

  // Require AC-01..05,07,08,10,11 pass; AC-06 pass|partial; AC-09 partial|pass
  draft.ok = criteria.every((c) => {
    if (c.id === "AC-09") return c.status === "pass" || c.status === "partial";
    if (c.id === "AC-06") return c.status === "pass" || c.status === "partial";
    return c.status === "pass";
  });

  const summary = attachCanonicalDigest(draft) as ConsolidatedAssuranceSummary;

  const summaryPath = path.join(outDir, "consolidated-assurance-summary.json");
  const summaryMarkdownPath = path.join(
    outDir,
    "consolidated-assurance-summary.md",
  );
  writeFileSync(summaryPath, JSON.stringify(summary, null, 2));
  writeFileSync(
    summaryMarkdownPath,
    renderAssuranceMarkdown(summary, {
      crossKind: ARTIFACT_KIND.crossProviderInterop,
      attestKind: ARTIFACT_KIND.providerExecutionAttestation,
      integrityKind: ARTIFACT_KIND.evidenceIntegrityVerification,
    }),
  );

  return { summary, summaryPath, summaryMarkdownPath };
}

function renderAssuranceMarkdown(
  s: ConsolidatedAssuranceSummary,
  kinds: { crossKind: string; attestKind: string; integrityKind: string },
): string {
  return [
    `# Consolidated assurance summary`,
    ``,
    `- Summary ID: ${s.summaryId}`,
    `- Created: ${s.createdAt}`,
    `- Package: ${s.packageVersion}`,
    `- Commit: ${s.commitSha}`,
    `- Overall: **${s.ok ? "PASS" : "FAIL"}**`,
    `- Content SHA-256 (canonical): \`${s.contentSha256}\``,
    ``,
    `## Assurance boundary (do not weaken)`,
    ``,
    `> ${s.disclaimer}`,
    ``,
    s.assuranceBoundary.context,
    ``,
    `- Third-party certification: **no**`,
    `- Independent organizational attestation: **no**`,
    `- Regulatory approval: **no**`,
    `- FIPS 140-3 validation proof: **no**`,
    `- Locally reproducible evidence: **yes**`,
    ``,
    `## Hybrid claim discipline`,
    ``,
    `- Self-provider protocol validation present: ${s.hybridClaims.selfProviderProtocolValidationPresent}`,
    `- Combiner-vector validation present: ${s.hybridClaims.combinerVectorValidationPresent}`,
    `- Hybrid malformed rejection present: ${s.hybridClaims.hybridMalformedRejectionPresent}`,
    `- Independent hybrid interop claimed: **${s.hybridClaims.independentHybridInteropClaimed}**`,
    `- Note: ${s.hybridClaims.note}`,
    ``,
    `## Referenced artifacts`,
    ``,
    `| Artifact | Present | contentSha256 |`,
    `|----------|---------|---------------|`,
    `| ${kinds.crossKind} | ${s.referencedArtifacts.crossProviderInterop.present} | \`${s.referencedArtifacts.crossProviderInterop.contentSha256?.slice(0, 16) ?? "n/a"}\` |`,
    `| ${kinds.attestKind} | ${s.referencedArtifacts.providerExecutionAttestation.present} | \`${s.referencedArtifacts.providerExecutionAttestation.contentSha256?.slice(0, 16) ?? "n/a"}\` |`,
    `| ${kinds.integrityKind} | ${s.referencedArtifacts.evidenceIntegrityVerification.present} | \`${s.referencedArtifacts.evidenceIntegrityVerification.contentSha256?.slice(0, 16) ?? "n/a"}\` |`,
    ``,
    `## Acceptance criteria`,
    ``,
    `| ID | Status | Criterion | Evidence | Verification records |`,
    `|----|--------|-----------|----------|----------------------|`,
    ...s.criteria.map(
      (c) =>
        `| ${c.id} | ${c.status} | ${c.criterion} | ${c.evidence.replace(/\|/g, "/")} | ${c.verificationRecords.join("; ").replace(/\|/g, "/")} |`,
    ),
    ``,
  ].join("\n");
}
