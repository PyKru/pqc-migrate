import type { DiscoveredDependency } from "../../migration/discovery/types";
import type { AssetRisk } from "../../migration/assessment";

export interface MigrationRecommendation {
  dependencyId: string;
  algorithm: string;
  purpose: string;
  path: string;
  riskScore: number;
  riskCategory: string;
  currentConfiguration: string;
  identifiedExposure: string;
  riskExplanation: string;
  recommendedApproach: string;
  relevantStandards: string[];
  compatibilityNotes: string;
  prerequisites: string;
  operationalImpact: string;
  validationRequirements: string;
  priority: number;
}

/**
 * Purpose-aware migration recommendations (skill §11).
 * Does not recommend blind algorithm swaps.
 */
export function buildRecommendation(
  dep: DiscoveredDependency | undefined,
  asset: AssetRisk,
  riskCategory: string,
): MigrationRecommendation {
  const purpose = dep?.purpose ?? "unknown";
  const algorithm = dep?.algorithm ?? "unknown";
  const path = dep?.sourcePath ?? "";

  let recommendedApproach =
    "Assess use-case-specific hybrid or PQC path; retain classical readers until inventory clears.";
  let relevantStandards = ["NIST FIPS 203", "NIST FIPS 204"];
  let operationalImpact = "Requires staged dual-stack rollout and client readiness checks.";
  let prerequisites =
    "Confirm owners; discovery remains read-only — no private-key extraction required for inventory.";

  // Purpose wins over algorithm-string heuristics (cert auth ≠ RSA encryption).
  if (purpose === "certificate-auth" || purpose === "tls" || purpose === "ca-infrastructure") {
    recommendedApproach =
      "Certificate/TLS: inventory CA and client PQ support; renew classical certs on schedule; pilot hybrid cert binding — never auto-invalidate or replace production certs.";
    relevantStandards = ["X.509", "TLS 1.3 (classical ≠ PQ)", "hybrid KEX when stack-supported"];
    operationalImpact = "Trust-store and CA issuance constraints dominate; coordinate with PKI owners.";
  } else if (purpose === "digital-signature" || purpose === "code-signing") {
    recommendedApproach =
      "RSA/ECC signatures: evaluate ML-DSA (FIPS 204) or SLH-DSA (FIPS 205) based on interoperability; prefer dual-sign during transition.";
    relevantStandards = ["NIST FIPS 204 (ML-DSA)", "NIST FIPS 205 (SLH-DSA eval)"];
  } else if (purpose === "api-authentication") {
    recommendedApproach =
      "API auth (JWT/mTLS): plan algorithm agility (e.g. dual verify); avoid silent RS256 downgrades; migrate signing keys with client rollout.";
    relevantStandards = ["NIST FIPS 204 for new signatures where applicable"];
  } else if (purpose === "ssh") {
    recommendedApproach =
      "SSH: inventory host/user key algorithms; plan dual host keys / PQ-capable KEX when OpenSSH build supports them; do not extract private keys.";
    relevantStandards = ["OpenSSH algorithm agility", "NIST PQC where available in SSH builds"];
  } else if (purpose === "database-encryption") {
    recommendedApproach =
      "Database encryption often wraps DEKs: rewrap KEKs toward ML-KEM/hybrid; do not assume ML-KEM decrypts historical rows without rewrap.";
    relevantStandards = ["NIST FIPS 203", "vendor TDE PQ roadmap"];
  } else if (
    purpose === "backup-encryption" ||
    ((purpose === "key-transport" || purpose === "data-encryption") &&
      /backup|historical|archive/i.test(path))
  ) {
    recommendedApproach =
      "Historical RSA-encrypted data: assess private-key availability, encryption format, and recovery before any rewrap; prefer hybrid rewrap of KEKs when keys are available.";
    prerequisites =
      "Prove recoverable plaintext/KEK path; retain legacy ciphertext; authorize rewrap explicitly.";
    operationalImpact = "May require offline batch rewrap; do not delete legacy blobs automatically.";
    relevantStandards = ["NIST FIPS 203 (ML-KEM)", "hybrid KEMs where stack-supported"];
  } else if (
    purpose === "key-transport" ||
    purpose === "data-encryption" ||
    /OAEP|envelope|JWK-RSA/i.test(algorithm)
  ) {
    recommendedApproach =
      "RSA key establishment / envelope wrap: evaluate ML-KEM-based or standardized hybrid key establishment; rewrap DEKs while retaining RSA unwrap until clients migrate.";
    relevantStandards = ["NIST FIPS 203 (ML-KEM)", "hybrid KEMs where stack-supported"];
  } else if (/ECDH|X25519/i.test(algorithm) && !/ECDSA/i.test(algorithm)) {
    recommendedApproach =
      "ECC key establishment: evaluate standardized hybrid ECDH + ML-KEM configurations; treat ECC signatures separately from ECDH.";
    relevantStandards = ["NIST FIPS 203", "hybrid ECDH+ML-KEM"];
  } else if (/ECDSA|ECC/i.test(algorithm)) {
    recommendedApproach =
      "ECC signatures: evaluate ML-DSA dual-sign strategies; do not conflate with ECDH migration.";
    relevantStandards = ["NIST FIPS 204 (ML-DSA)"];
  }

  return {
    dependencyId: asset.dependencyId,
    algorithm,
    purpose,
    path,
    riskScore: asset.score,
    riskCategory,
    currentConfiguration: `${algorithm} for ${purpose}`,
    identifiedExposure:
      "Classical public-key algorithms remain exposed to sufficiently capable quantum computers (HNDL for long-lived confidentiality).",
    riskExplanation: asset.rationale.join(" "),
    recommendedApproach,
    relevantStandards,
    compatibilityNotes: dep?.compatibilityNotes ?? "",
    prerequisites,
    operationalImpact,
    validationRequirements:
      "Dry-run first; round-trip encrypt/decrypt; prove RSA-path and PQ-path where hybrid; retain rollback checkpoints.",
    priority: asset.recommendedSequence,
  };
}
