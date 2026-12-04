/**
 * CRI-Discovery evidence-band confidence calibration — SoT after
 * CRI-TRANSFORM-01-B33 leaf extract (TX-P4-DISC second reversible leaf).
 *
 * Extracted from `discovery/confidence.ts` (compatibility re-export retained
 * at old path). ADV-DISC-007 honesty: ordinal evidence bands, not calibrated
 * probabilities or risk scores. Does not merge Model A/B inventories (ADR 0002).
 * Holds unchanged.
 */

import type { ObservationKind, SourceDetectionCategory } from "./types";

export type ConfidenceBand =
  | "direct-x509-parse"
  | "pkcs12-cert-parse"
  | "jwks-public-parse"
  | "direct-tls-handshake"
  | "telemetry-established"
  | "telemetry-incomplete"
  | "telemetry-supporting"
  | "ssh-host-key-parse"
  | "ssh-config-declared"
  | "k8s-tls-secret-parse"
  | "tls-config-declared"
  | "source-api-call"
  | "source-api-reference"
  | "source-import-or-potential"
  | "source-string-literal"
  | "source-comment"
  | "dependency-manifest-inferred"
  | "unknown-low";

export interface CalibratedConfidence {
  /** Ordinal honesty score in [0, 1] — NOT a calibrated probability. */
  confidence: number;
  band: ConfidenceBand;
  /** Why this band was chosen. */
  basis: string[];
  /** Explicit non-claims retained on every emission. */
  nonClaims: string[];
}

export interface ConfidenceCalibrationInput {
  collectorId: string;
  observationKind: ObservationKind;
  method?: string;
  detectionCategory?: SourceDetectionCategory;
  /** Passive TLS handshake completeness when known. */
  handshakeCompleteness?: string;
  /** Extra basis lines appended after the band default. */
  extraBasis?: string[];
}

const NON_CLAIMS = [
  "confidence is an ordinal evidence band, not a calibrated probability",
  "confidence is not a risk score or migration urgency",
  "numeric value must not be marketed as production accuracy",
] as const;

const BAND_TABLE: Record<
  ConfidenceBand,
  { confidence: number; basis: string[] }
> = {
  "direct-x509-parse": {
    confidence: 0.95,
    basis: [
      "X.509 bytes parsed directly (subject public key + signature fields when available)",
    ],
  },
  "pkcs12-cert-parse": {
    confidence: 0.92,
    basis: [
      "X.509 parsed from PKCS#12 public certBag (private-key bags refused; not runtime)",
    ],
  },
  "jwks-public-parse": {
    confidence: 0.9,
    basis: [
      "Public JWK parameters parsed from local JWKS/JWK file (private fields refused; not live OIDC)",
    ],
  },
  "direct-tls-handshake": {
    confidence: 0.88,
    basis: [
      "Authorized live TLS probe completed a handshake (default negotiation observed)",
    ],
  },
  "telemetry-established": {
    confidence: 0.85,
    basis: ["Passive telemetry marks handshake established"],
  },
  "telemetry-incomplete": {
    confidence: 0.55,
    basis: ["Passive telemetry handshake incomplete/failed/unknown"],
  },
  "telemetry-supporting": {
    confidence: 0.7,
    basis: ["Supporting sensor evidence for correlated passive observation"],
  },
  "ssh-host-key-parse": {
    confidence: 0.85,
    basis: ["SSH host public key file parsed (not a live session)"],
  },
  "ssh-config-declared": {
    confidence: 0.7,
    basis: ["SSH configuration declared algorithms (not negotiated session)"],
  },
  "k8s-tls-secret-parse": {
    confidence: 0.9,
    basis: [
      "X.509 parsed from kubernetes.io/tls Secret filesystem manifest tls.crt (not live API)",
    ],
  },
  "tls-config-declared": {
    confidence: 0.7,
    basis: [
      "TLS terminator configuration directives declared in filesystem config (not negotiated session, not cert parse)",
    ],
  },
  "source-api-call": {
    confidence: 0.6,
    basis: ["Source partition classified as API_CALL_DETECTED"],
  },
  "source-api-reference": {
    confidence: 0.45,
    basis: ["Source partition classified as API_REFERENCE_DETECTED"],
  },
  "source-import-or-potential": {
    confidence: 0.45,
    basis: ["Source import or potential-usage detection (not confirmed call)"],
  },
  "source-string-literal": {
    confidence: 0.2,
    basis: ["Match confined to string literal — not usage evidence"],
  },
  "source-comment": {
    confidence: 0.1,
    basis: ["Match confined to comment — not usage evidence"],
  },
  "dependency-manifest-inferred": {
    confidence: 0.4,
    basis: ["Dependency/manifest presence is inferred — not runtime proof"],
  },
  "unknown-low": {
    confidence: 0.25,
    basis: ["Insufficient evidence class mapping — fail-closed low band"],
  },
};

function bandForSourceCategory(
  category?: SourceDetectionCategory,
): ConfidenceBand {
  switch (category) {
    case "COMMENT_MATCH":
      return "source-comment";
    case "STRING_LITERAL_MATCH":
      return "source-string-literal";
    case "API_CALL_DETECTED":
      return "source-api-call";
    case "API_REFERENCE_DETECTED":
      return "source-api-reference";
    case "IMPORT_DETECTED":
    case "POTENTIAL_CRYPTO_USAGE":
      return "source-import-or-potential";
    default:
      return "unknown-low";
  }
}

/**
 * Map collector evidence class → ordinal confidence band.
 * Prefer this over hard-coded magic numbers at call sites.
 */
export function calibrateConfidence(
  input: ConfidenceCalibrationInput,
): CalibratedConfidence {
  let band: ConfidenceBand;

  switch (input.collectorId) {
    case "certificates":
      band = "direct-x509-parse";
      break;
    case "pkcs12":
      band = "pkcs12-cert-parse";
      break;
    case "jwks":
      band = "jwks-public-parse";
      break;
    case "tls-endpoint":
      band = "direct-tls-handshake";
      break;
    case "passive-network": {
      if (input.method?.includes("supporting-sensor")) {
        band = "telemetry-supporting";
      } else if (input.handshakeCompleteness === "established") {
        band = "telemetry-established";
      } else {
        band = "telemetry-incomplete";
      }
      break;
    }
    case "ssh": {
      band =
        input.method === "ssh-host-key-parse" ||
        input.observationKind === "DIRECTLY_OBSERVED"
          ? "ssh-host-key-parse"
          : "ssh-config-declared";
      break;
    }
    case "kubernetes-tls":
      band = "k8s-tls-secret-parse";
      break;
    case "tls-config":
    case "apache-tls":
      // Sibling declared-config honesty class (CRI-DISCOVERY-APACHE-TLS-01).
      band = "tls-config-declared";
      break;
    case "source-code":
      band = bandForSourceCategory(input.detectionCategory);
      break;
    case "dependencies":
      band = "dependency-manifest-inferred";
      break;
    default:
      band = "unknown-low";
  }

  // Weak observation kinds never outrank their evidence class upward.
  if (
    input.observationKind === "UNKNOWN" &&
    band !== "source-comment" &&
    band !== "source-string-literal"
  ) {
    band = "unknown-low";
  }

  const entry = BAND_TABLE[band];
  return {
    confidence: entry.confidence,
    band,
    basis: [...entry.basis, ...(input.extraBasis ?? [])],
    nonClaims: [...NON_CLAIMS],
  };
}

/** Format calibration into evidence notes (stable, grep-friendly). */
export function confidenceNotes(cal: CalibratedConfidence): string[] {
  return [
    `confidenceBand=${cal.band}`,
    ...cal.basis.map((b) => `confidenceBasis:${b}`),
    ...cal.nonClaims.map((n) => `confidenceNonClaim:${n}`),
  ];
}
