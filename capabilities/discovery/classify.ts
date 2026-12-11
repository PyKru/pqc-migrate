/**
 * CRI-Discovery quantum/algorithm classification helpers — SoT after
 * CRI-TRANSFORM-01-B35 leaf extract (TX-P4-DISC fourth reversible leaf).
 *
 * Extracted from `discovery/classify.ts` (compatibility re-export retained at
 * old path). Classification / priority guidance only — not a production
 * cutover grant. Does not merge Model A/B inventories (ADR 0002). Holds
 * unchanged.
 */

import type {
  AlgorithmFamily,
  CryptographicAsset,
  CryptographicRole,
  QuantumClassification,
  SourceDetectionCategory,
} from "./types";

const PK_VULNERABLE = new Set([
  "RSA",
  "ECDSA",
  "ECDH",
  "Ed25519",
  "Ed448",
  "X25519",
  "X448",
  "DSA",
  "DH",
]);

const PQ_RESISTANT = new Set([
  "ML-KEM",
  "ML-KEM-512",
  "ML-KEM-768",
  "ML-KEM-1024",
  "ML-DSA",
  "ML-DSA-44",
  "ML-DSA-65",
  "ML-DSA-87",
  "SLH-DSA",
]);

const WEAK_DETECTION = new Set<SourceDetectionCategory>([
  "COMMENT_MATCH",
  "STRING_LITERAL_MATCH",
]);

export function familyOf(algorithm?: string): AlgorithmFamily {
  if (!algorithm) return "UNKNOWN";
  const a = algorithm.toUpperCase();
  if (a.includes("ML-KEM") || a.includes("KYBER")) return "ML-KEM";
  if (a.includes("ML-DSA") || a.includes("DILITHIUM")) return "ML-DSA";
  if (a.includes("SLH-DSA") || a.includes("SPHINCS")) return "SLH-DSA";
  if (a.startsWith("RSA") || a.includes("RSA")) return "RSA";
  if (
    a.includes("ECDSA") ||
    a.includes("ECDH") ||
    a.includes("ED25519") ||
    a.includes("X25519") ||
    a.includes("P-256") ||
    a.includes("P-384") ||
    /(^|[^A-Z])EC([^A-Z]|$)/.test(a) ||
    a.startsWith("EC-")
  ) {
    return "ECC";
  }
  if (a.includes("AES")) return "AES";
  if (a.includes("CHACHA")) return "ChaCha20";
  if (a.includes("SHA3")) return "SHA3";
  if (a.includes("SHA")) return "SHA2";
  if (a.includes("HMAC")) return "HMAC";
  return "OTHER";
}

export function classifyQuantum(options: {
  algorithm?: string;
  /** Prefer negotiated key exchange for TLS transport posture when present. */
  negotiatedKeyExchange?: string;
  family?: AlgorithmFamily;
  roles: CryptographicRole[];
  keySize?: number;
  observationKind: string;
  detectionCategory?: SourceDetectionCategory;
}): {
  classification: QuantumClassification;
  reasons: string[];
  migrationPriority: number;
} {
  const reasons: string[] = [];
  // Transport posture: negotiated KEX outranks legacy algorithm when both exist.
  const postureAlg = options.negotiatedKeyExchange ?? options.algorithm;
  const family = options.family ?? familyOf(postureAlg);
  const alg = (postureAlg ?? "").toUpperCase();
  const weak = options.detectionCategory
    ? WEAK_DETECTION.has(options.detectionCategory)
    : false;

  if (weak) {
    reasons.push(
      `Detection category ${options.detectionCategory} is not evidence of cryptographic usage`,
    );
    reasons.push("Migration priority capped — investigate only if corroborated");
    return {
      classification: "UNKNOWN",
      reasons,
      migrationPriority: options.detectionCategory === "COMMENT_MATCH" ? 5 : 10,
    };
  }

  const isPkRole = options.roles.some((r) =>
    [
      "key-establishment",
      "key-encapsulation",
      "digital-signature",
      "certificate-authentication",
      "ssh-authentication",
      "tls",
      "code-signing",
    ].includes(r),
  );

  if (
    family === "ML-KEM" ||
    family === "ML-DSA" ||
    family === "SLH-DSA" ||
    alg.includes("PQC-LIBRARY") ||
    [...PQ_RESISTANT].some((p) => alg.includes(p))
  ) {
    reasons.push("NIST PQC algorithm family detected");
    return {
      classification: "QUANTUM_RESISTANT",
      reasons,
      migrationPriority: options.observationKind === "INFERRED" ? 20 : 15,
    };
  }

  if (family === "AES" || family === "ChaCha20") {
    reasons.push(
      "Symmetric cipher — Grover reduces effective strength; not a public-key migration target",
    );
    return {
      classification: "QUANTUM_IMPACT_REDUCED_STRENGTH",
      reasons,
      migrationPriority: 25,
    };
  }

  if (family === "SHA2" || family === "SHA3" || family === "HMAC") {
    reasons.push("Hash/MAC — not primary public-key PQC migration target");
    return {
      classification: "NOT_APPLICABLE",
      reasons,
      migrationPriority: 10,
    };
  }

  if (
    family === "RSA" ||
    family === "ECC" ||
    family === "FFC" ||
    [...PK_VULNERABLE].some((p) => alg.includes(p))
  ) {
    if (!isPkRole && options.roles.includes("unknown")) {
      reasons.push(
        "Classical public-key algorithm name seen but role uncertain",
      );
      return {
        classification: "QUANTUM_VULNERABLE",
        reasons,
        migrationPriority: 55,
      };
    }
    reasons.push(
      "Classical public-key cryptography is quantum-vulnerable for the observed role",
    );
    let priority = 70;
    if (
      options.roles.includes("tls") ||
      options.roles.includes("certificate-authentication")
    ) {
      priority += 15;
      reasons.push("Externally relevant authentication / TLS context");
    }
    if (options.keySize && options.keySize <= 1024) {
      priority += 10;
      reasons.push("Small classical key size increases classical risk as well");
    }
    if (options.observationKind === "INFERRED") {
      priority -= 20;
      reasons.push(
        "Observation is inferred — confirm runtime usage before cutover",
      );
    }
    if (options.observationKind === "PARSED_FROM_SOURCE") {
      priority -= 5;
      reasons.push("Source reference is not proof of runtime negotiation");
    }
    if (options.detectionCategory === "POTENTIAL_CRYPTO_USAGE") {
      priority = Math.min(priority, 40);
      reasons.push("Potential usage only — not confirmed API call");
    }
    if (options.detectionCategory === "IMPORT_DETECTED") {
      priority = Math.min(priority, 35);
      reasons.push("Import detected — not proof of call or runtime use");
    }
    return {
      classification: "QUANTUM_VULNERABLE",
      reasons,
      migrationPriority: Math.min(100, Math.max(0, priority)),
    };
  }

  reasons.push("Algorithm family unknown or unsupported for classification");
  return { classification: "UNKNOWN", reasons, migrationPriority: 40 };
}

export function applyClassification<
  T extends Pick<
    CryptographicAsset,
    | "algorithm"
    | "algorithmFamily"
    | "parameterSet"
    | "negotiatedKeyExchange"
    | "roles"
    | "keySize"
    | "observationKind"
    | "detectionCategory"
    | "quantumClassification"
    | "migrationPriority"
    | "classificationReasons"
  >,
>(asset: T): T {
  const result = classifyQuantum({
    algorithm: asset.algorithm,
    negotiatedKeyExchange: asset.negotiatedKeyExchange,
    family: asset.algorithmFamily,
    roles: asset.roles,
    keySize: asset.keySize,
    observationKind: asset.observationKind,
    detectionCategory: asset.detectionCategory,
  });
  const posture = asset.negotiatedKeyExchange ?? asset.algorithm;
  return {
    ...asset,
    algorithmFamily: asset.algorithmFamily ?? familyOf(posture),
    quantumClassification: result.classification,
    migrationPriority: result.migrationPriority,
    classificationReasons: result.reasons,
  };
}
