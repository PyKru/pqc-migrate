/**
 * CRI-PQM pure-PQ destination profile — SoT after
 * CRI-TRANSFORM-01-B44 leaf extract (TX-P5-PQM second reversible leaf).
 *
 * Extracted from `migration/planning/destination-profile.ts` (compatibility
 * re-export retained at old path). Planning destination profile only —
 * hybrid is transition-only; Wave D cert cutover is never automatic; not a
 * claim that RSA-2048 is classically broken. Planning ≠ execution ≠ cutover.
 * Holds unchanged.
 */

import type { MigrationPhase } from "../../core/policy-engine";
import type {
  DiscoveryReport,
  DiscoveredDependency,
} from "../../migration/discovery";
import type { RiskPosture } from "./assessment";

/**
 * Pure-PQ destination profile (Wave 2 — rsa-urgency-readiness).
 * Hybrid remains the bridge (transition-only), not the forever state.
 */
export type HybridRole = "transition-only";

export type SlhDsaRole = "evaluation";

export interface PurePqDestinationProfile {
  id: "pure-pq-default-v0.1";
  kem: "ML-KEM-768";
  signature: "ML-DSA-65";
  aead: "AES-256-GCM";
  hybridRole: HybridRole;
  hybridExamples: Array<"X25519+ML-KEM-768" | "RSA+ML-KEM dual-unwrap">;
  slhDsa: {
    role: SlhDsaRole;
    niches: Array<"firmware" | "code-signing">;
    defaultAppSignature: false;
  };
  standards: Array<"NIST FIPS 203" | "NIST FIPS 204" | "NIST FIPS 205 (eval)">;
  disclaimer: string;
}

export const PURE_PQ_DESTINATION: PurePqDestinationProfile = {
  id: "pure-pq-default-v0.1",
  kem: "ML-KEM-768",
  signature: "ML-DSA-65",
  aead: "AES-256-GCM",
  hybridRole: "transition-only",
  hybridExamples: ["X25519+ML-KEM-768", "RSA+ML-KEM dual-unwrap"],
  slhDsa: {
    role: "evaluation",
    niches: ["firmware", "code-signing"],
    defaultAppSignature: false,
  },
  standards: ["NIST FIPS 203", "NIST FIPS 204", "NIST FIPS 205 (eval)"],
  disclaimer:
    "Destination profile names a pure-PQ end state for planning. Hybrid (X25519+ML-KEM, RSA dual-unwrap) is transition-only. SLH-DSA remains evaluation for firmware/code-signing niches — not the default application signature. This is not a claim that RSA-2048 is classically broken today.",
};

export type CutoverWaveId = "A" | "B" | "C" | "D";

export interface CutoverWave {
  id: CutoverWaveId;
  title: string;
  phaseHint: MigrationPhase;
  summary: string;
  operatorActions: string[];
  autoReplaceCerts: false;
}

/** Wave A→D cutover path toward pure-PQ (manual / authorize-gated). */
export const PURE_PQ_CUTOVER_WAVES: CutoverWave[] = [
  {
    id: "A",
    title: "Hybrid rewrap",
    phaseHint: "hybrid-dual",
    summary:
      "Rewrap DEKs / KEKs under hybrid (RSA+ML-KEM or X25519+ML-KEM) while private keys still work; retain legacy blobs.",
    operatorActions: [
      "Authorize hybrid rewrap pilots for highest-scoring key-transport, backup, and DB wraps.",
      "Prove dual-path decrypt; keep classical unwrap until clients migrate.",
    ],
    autoReplaceCerts: false,
  },
  {
    id: "B",
    title: "Dual-sign",
    phaseHint: "hybrid-dual",
    summary:
      "Add ML-DSA-65 dual-sign alongside RSA/ECC signatures for API auth and code-signing pilots.",
    operatorActions: [
      "Pilot dual-verify clients; do not drop RSA verify until inventory clears.",
      "Keep SLH-DSA evaluation-only for firmware/code-signing niches.",
    ],
    autoReplaceCerts: false,
  },
  {
    id: "C",
    title: "Retire classical from new writes",
    phaseHint: "pq-primary",
    summary:
      "Stop issuing classical-only KEMs/signatures for new writes; prefer ML-KEM-768 + ML-DSA-65 + AES-256-GCM.",
    operatorActions: [
      "Gate new writes to destination algorithms; retain classical readers for unfinished consumers.",
      "Block silent downgrade; explicit downgrades require allowlist + audit reason.",
    ],
    autoReplaceCerts: false,
  },
  {
    id: "D",
    title: "Cert / PKI cutover (manual)",
    phaseHint: "pq-only",
    summary:
      "Operator-driven CA/TLS cutover after client readiness — assessment and sequencing only; never auto-replace production certificates.",
    operatorActions: [
      "Inventory classical-only TLS terminations and RSA certs.",
      "Sequence CA issuance and trust-store updates manually with authorization.",
    ],
    autoReplaceCerts: false,
  },
];

export interface ClassicalDependencySummary {
  dependencyId: string;
  algorithm: string;
  purpose: string;
  path: string;
  whyClassical: string;
}

function isClassicalPublicKey(dep: DiscoveredDependency): boolean {
  return /RSA|ECC|ECDSA|ECDH|X25519|ssh-rsa|classical/i.test(dep.algorithm);
}

/**
 * Assets that remain classical-dependent relative to the pure-PQ destination.
 */
export function listClassicalDependencies(
  discovery: DiscoveryReport,
): ClassicalDependencySummary[] {
  return discovery.dependencies
    .filter(isClassicalPublicKey)
    .map((dep) => ({
      dependencyId: dep.id,
      algorithm: dep.algorithm,
      purpose: dep.purpose,
      path: dep.sourcePath,
      whyClassical: classicalWhy(dep),
    }));
}

function classicalWhy(dep: DiscoveredDependency): string {
  if (dep.purpose === "tls" || dep.purpose === "certificate-auth") {
    return "Classical TLS/cert path — Wave D manual PKI cutover; never auto-replaced.";
  }
  if (
    dep.purpose === "digital-signature" ||
    dep.purpose === "code-signing" ||
    dep.purpose === "api-authentication"
  ) {
    return "Classical signature/auth — dual-sign (Wave B) then retire from new writes (Wave C).";
  }
  if (
    dep.purpose === "key-transport" ||
    dep.purpose === "backup-encryption" ||
    dep.purpose === "database-encryption" ||
    dep.purpose === "data-encryption"
  ) {
    return "Classical KEM/wrap — hybrid rewrap (Wave A) then pure-PQ new wraps (Wave C).";
  }
  return "Classical public-key dependency relative to ML-KEM-768 / ML-DSA-65 destination.";
}

export function recommendedBridgePhase(posture: RiskPosture): MigrationPhase {
  // Elevated/emergency still start at hybrid bridge; pq-only is never auto.
  if (posture === "emergency") return "hybrid-dual";
  if (posture === "elevated") return "hybrid-dual";
  return "hybrid-dual";
}

export function purePqEndStateSummary(): string {
  return `${PURE_PQ_DESTINATION.kem} + ${PURE_PQ_DESTINATION.signature} with ${PURE_PQ_DESTINATION.aead} envelopes; hybrid marked ${PURE_PQ_DESTINATION.hybridRole}`;
}
