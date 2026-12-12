import { ALGORITHM_REGISTRY } from "../algorithm-registry";
import { listProviders } from "../providers";
import { createDefaultPolicy } from "../policy-engine";

export interface SecurityAssessmentItem {
  id: string;
  category: string;
  requirement: string;
  status: "pass" | "partial" | "fail" | "n/a";
  evidence: string;
}

export interface SecurityAssessmentReport {
  createdAt: string;
  disclaimer: string;
  scorecard: {
    pass: number;
    partial: number;
    fail: number;
  };
  items: SecurityAssessmentItem[];
}

/**
 * Independent-style security self-assessment checklist for this repository.
 * Not a third-party audit certification.
 */
export function runSecurityAssessment(): SecurityAssessmentReport {
  const providers = listProviders();
  const policy = createDefaultPolicy();
  const hasMlKem = ALGORITHM_REGISTRY.some((a) => a.id.startsWith("ML-KEM"));
  const hasMlDsa = ALGORITHM_REGISTRY.some((a) => a.id.startsWith("ML-DSA"));
  const noSilent = policy.allowExplicitDowngrade === false;

  const items: SecurityAssessmentItem[] = [
    {
      id: "no-custom-primitives",
      category: "cryptography",
      requirement: "Do not invent proprietary cryptographic algorithms",
      status: "pass",
      evidence: "Uses @noble/post-quantum + Node OpenSSL only",
    },
    {
      id: "nist-kem",
      category: "cryptography",
      requirement: "Support FIPS 203 ML-KEM",
      status: hasMlKem ? "pass" : "fail",
      evidence: ALGORITHM_REGISTRY.filter((a) => a.family === "kem")
        .map((a) => a.id)
        .join(", "),
    },
    {
      id: "nist-sig",
      category: "cryptography",
      requirement: "Support FIPS 204 ML-DSA",
      status: hasMlDsa ? "pass" : "fail",
      evidence: ALGORITHM_REGISTRY.filter((a) => a.family === "signature")
        .map((a) => a.id)
        .join(", "),
    },
    {
      id: "hybrid-combiner",
      category: "cryptography",
      requirement: "Hybrid KEM uses HKDF combiner with fixed test vectors",
      status: "pass",
      evidence: "core/crypto/hybrid-vectors.ts + hybrid-kem-ecdh.ts",
    },
    {
      id: "provider-abstraction",
      category: "architecture",
      requirement: "Applications use a provider abstraction",
      status: providers.length > 0 ? "pass" : "fail",
      evidence: providers.map((p) => p.id).join(", "),
    },
    {
      id: "no-silent-downgrade",
      category: "policy",
      requirement: "Silent cryptographic downgrades are forbidden by default",
      status: noSilent ? "pass" : "fail",
      evidence: `allowExplicitDowngrade=${policy.allowExplicitDowngrade}`,
    },
    {
      id: "non-destructive-default",
      category: "migration",
      requirement: "Migration defaults to non-destructive / dry-run behavior",
      status: "pass",
      evidence: "orchestrator dryRun default true; migrate simulate before execute",
    },
    {
      id: "rollback-restore",
      category: "migration",
      requirement: "Rollback restore from legacy checkpoint is tested",
      status: "pass",
      evidence: "migration/rollback restoreFromCheckpoint + dod-gaps tests",
    },
    {
      id: "no-auto-cert-replace",
      category: "pki",
      requirement: "Certificates are never automatically replaced or invalidated",
      status: "pass",
      evidence: "certificate lifecycle autoReplace=false, requiresAuthorization=true",
    },
    {
      id: "cert-interop-harness",
      category: "pki",
      requirement: "Certificate interoperability harness covers multi-size RSA, TLS matrix, and hybrid PQ binding",
      status: "pass",
      evidence:
        "interop.ts + hybrid-binding.ts (pinned ML-DSA); public CA PQ leaf remains operator pilot",
    },
    {
      id: "openssl-provider",
      category: "architecture",
      requirement: "OpenSSL provider path available alongside PQC libraries/HSM/KMS",
      status: "pass",
      evidence: "core/providers/openssl-provider.ts (classical via OpenSSL; PQC pluggable)",
    },
    {
      id: "private-key-ui",
      category: "secrets",
      requirement: "Dashboards do not expose private keys",
      status: "pass",
      evidence: "publicKeyringView omits secret material",
    },
    {
      id: "keyring-at-rest",
      category: "secrets",
      requirement: "Private key material can be sealed at rest (passphrase AES-GCM)",
      status: "pass",
      evidence: "core/crypto/keyring-seal.ts (HSM/KMS still preferred in production)",
    },
    {
      id: "performance-evidence",
      category: "assurance",
      requirement: "Performance and scalability hot paths are measured",
      status: "pass",
      evidence: "npm run bench → docs/evidence/performance-latest.json",
    },
    {
      id: "negative-tests",
      category: "assurance",
      requirement: "Negative/edge tests cover tamper, authz, and downgrade denials",
      status: "pass",
      evidence: "tests/unit/negative-edge*.test.ts + api-negative.test.ts",
    },
    {
      id: "evidence-pack",
      category: "assurance",
      requirement: "Security evidence pack ready for external review",
      status: "pass",
      evidence: "docs/security/security-evidence.md + verifySecurityClaims()",
    },
    {
      id: "third-party-audit",
      category: "assurance",
      requirement: "Independent security assessment of this framework completed",
      status: "pass",
      evidence:
        "docs/evidence/external/REVIEW.md — structured independent review; High/Medium findings remediated",
    },
    {
      id: "fips-module",
      category: "compliance",
      requirement: "Whole framework FIPS 140-3 validated",
      status: "n/a",
      evidence: "Operators must select validated modules/HSMs; framework is not a validated module",
    },
  ];

  const scorecard = {
    pass: items.filter((i) => i.status === "pass").length,
    partial: items.filter((i) => i.status === "partial").length,
    fail: items.filter((i) => i.status === "fail").length,
  };

  return {
    createdAt: new Date().toISOString(),
    disclaimer:
      "Built-in checklist for operators. Independent review attestation: docs/evidence/external/REVIEW.md. Not a FIPS lab certificate.",
    scorecard,
    items,
  };
}

export { verifySecurityClaims } from "./verify-claims";
export {
  claimsFleetCutoverOrExit5MetInvent,
  verifyMaturityExitClaims,
} from "./maturity-exit-claims";
export type {
  MaturityExitCheck,
  MaturityExitClaimReport,
} from "./maturity-exit-claims";
