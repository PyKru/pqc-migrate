/**
 * Phase 2 M3 — claim normalization into cryptographic taxonomy.
 * Never expands parameter-set or operation scope beyond the extracted claim.
 * Pure view — does not mutate the durable claim record.
 
 *
 * SoT after CRI-TRANSFORM-01-B74 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/research/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 scope.
*/
import { CvrDomainError } from "../errors";
import type { CvrCaseService } from "../service";
import type {
  ClaimOutcomeCategory,
  CryptographicClaim,
  CvrId,
  NormalizedPrimitiveCategory,
} from "../types";

export interface NormalizedClaimView {
  claimId: CvrId;
  claimVersion: number;
  primitiveCategory: NormalizedPrimitiveCategory;
  construction: string | undefined;
  parameterSet: string | undefined;
  parameterSetKnown: boolean;
  operation: string | undefined;
  outcomeCategory: ClaimOutcomeCategory;
  reducedRound: boolean;
  theoreticalOnly: boolean;
  implementationSideChannel: boolean;
  protocolLevel: boolean;
  warnings: string[];
  /** Explicitly outside this claim's scope. */
  outOfScope: string[];
}

const FAMILY_MAP: Array<{ match: RegExp; category: NormalizedPrimitiveCategory }> = [
  {
    match: /^rsa[-_]?oaep|^rsa[-_]?kem|^rsa[-_]?encrypt|^rsa[-_]?key[-_]?transport/i,
    category: "RSA_KEY_TRANSPORT",
  },
  { match: /^rsa[-_]?(pkcs1|pss|ssa|sign)/i, category: "RSA_SIGNATURES" },
  { match: /^rsa$/i, category: "UNKNOWN" },
  { match: /^ecdh|^x25519|^x448/i, category: "ECDH" },
  { match: /^ecdsa|^ed25519|^ed448/i, category: "ECDSA" },
  { match: /^ffdh|^ffdhe|^modp/i, category: "FINITE_FIELD_DH" },
  {
    match: /^ml[-_]?kem|^kyber|^classic[-_]?mceliece|^hqc|^bike/i,
    category: "POST_QUANTUM_KEM",
  },
  {
    match: /^ml[-_]?dsa|^dilithium|^falcon|^sphincs|^slh[-_]?dsa/i,
    category: "POST_QUANTUM_SIGNATURE",
  },
  { match: /^kem$/i, category: "CLASSICAL_KEM" },
  {
    match: /^(aes[-_]?gcm|chacha20|aes[-_]?cbc|symmetric)/i,
    category: "SYMMETRIC_ENCRYPTION",
  },
  { match: /^(sha[-_]?[0-9]|shake|blake|hash)/i, category: "HASH_FUNCTION" },
  { match: /^(hkdf|pbkdf|scrypt|argon|kdf)/i, category: "KEY_DERIVATION" },
  { match: /^hybrid/i, category: "HYBRID_CONSTRUCTION" },
  { match: /^(tls|ssl)/i, category: "UNKNOWN" },
];

function classifyPrimitive(claim: CryptographicClaim): {
  category: NormalizedPrimitiveCategory;
  warnings: string[];
  outOfScope: string[];
} {
  const warnings: string[] = [];
  const outOfScope: string[] = [];
  const family = (claim.algorithmFamily ?? claim.primitive ?? claim.construction ?? "").trim();
  const construction = (claim.construction ?? "").trim();
  const protocol = (claim.protocolContext ?? "").toLowerCase();

  if (!family && !construction) {
    return { category: "UNKNOWN", warnings: ["primitive/family unknown"], outOfScope };
  }

  const hay = `${family} ${construction}`.trim();

  if (/^rsa/i.test(hay) || /^rsa/i.test(family)) {
    const op = construction || claim.claimedOutcome || "";
    if (/sign|pss|pkcs1v1_5[-_]?sign|ssa/i.test(op) || /signature/i.test(claim.claimType)) {
      outOfScope.push("RSA key transport / encryption");
      return { category: "RSA_SIGNATURES", warnings, outOfScope };
    }
    if (/oaep|encrypt|key[-_]?transport|kem/i.test(op)) {
      outOfScope.push("RSA signatures");
      return { category: "RSA_KEY_TRANSPORT", warnings, outOfScope };
    }
    warnings.push(
      "RSA mentioned without operation — not mapping to signatures or key transport",
    );
    outOfScope.push("unspecified RSA operations");
    return { category: "UNKNOWN", warnings, outOfScope };
  }

  if (/ecdh|x25519|x448/i.test(hay) && !/ecdsa|ed25519|ed448/i.test(hay)) {
    outOfScope.push("ECDSA / EdDSA signatures");
    return { category: "ECDH", warnings, outOfScope };
  }
  if (/ecdsa|ed25519|ed448/i.test(hay) && !/ecdh/i.test(hay)) {
    outOfScope.push("ECDH key agreement");
    return { category: "ECDSA", warnings, outOfScope };
  }

  if (/ml[-_]?kem|kyber/i.test(hay)) {
    outOfScope.push("ML-DSA / Dilithium signatures", "other ML-KEM parameter sets not named");
    return { category: "POST_QUANTUM_KEM", warnings, outOfScope };
  }
  if (/ml[-_]?dsa|dilithium|falcon|sphincs|slh/i.test(hay)) {
    outOfScope.push("ML-KEM / Kyber KEMs");
    return { category: "POST_QUANTUM_SIGNATURE", warnings, outOfScope };
  }

  if (/tls|cipher[-_]?suite/i.test(protocol) || /tls/i.test(hay)) {
    warnings.push(
      "TLS/protocol context present — cipher-suite naming is not automatically negotiated KEX scope",
    );
    outOfScope.push("unnegotiated TLS key-exchange methods not evidenced in claim");
  }

  for (const rule of FAMILY_MAP) {
    if (rule.match.test(hay) || rule.match.test(family)) {
      return { category: rule.category, warnings, outOfScope };
    }
  }

  return {
    category: "UNKNOWN",
    warnings: [...warnings, "unclassified primitive family"],
    outOfScope,
  };
}

function inferOutcome(claim: CryptographicClaim): {
  outcome: ClaimOutcomeCategory;
  reducedRound: boolean;
  theoreticalOnly: boolean;
  implementationSideChannel: boolean;
  protocolLevel: boolean;
} {
  if (claim.outcomeCategory) {
    const o = claim.outcomeCategory;
    return {
      outcome: o,
      reducedRound: o === "REDUCED_ROUND_RESULT",
      theoreticalOnly:
        o === "THEORETICAL_CRYPTOANALYSIS" || o === "ASYMPTOTIC_RESULT",
      implementationSideChannel: o === "IMPLEMENTATION_SIDE_CHANNEL",
      protocolLevel: o === "PROTOCOL_LEVEL_WEAKNESS",
    };
  }

  const text = [
    claim.claimedOutcome,
    claim.attackModel,
    claim.experimentalConditions,
    ...(claim.limitations ?? []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const reducedRound = /reduced[-_ ]?round|r\s*=\s*\d+|fewer rounds/i.test(text);
  const theoreticalOnly =
    /theoretical|asymptotic|complexity[-_ ]?reduction|security proof/i.test(text) &&
    !/practical|implemented|deployed|real[-_ ]?world/i.test(text);
  const implementationSideChannel =
    /side[-_ ]?channel|timing|cache|power|em leak|spectre/i.test(text);
  const protocolLevel = /protocol|handshake|downgrade|oracle in tls/i.test(text);

  let outcome: ClaimOutcomeCategory = "UNSUPPORTED_OR_UNCLEAR_CLAIM";
  if (implementationSideChannel) outcome = "IMPLEMENTATION_SIDE_CHANNEL";
  else if (reducedRound) outcome = "REDUCED_ROUND_RESULT";
  else if (protocolLevel) outcome = "PROTOCOL_LEVEL_WEAKNESS";
  else if (/practical attack|demonstrated attack|break demonstrated/i.test(text))
    outcome = "PRACTICAL_ATTACK_DEMONSTRATED";
  else if (/experimental|bench|measured/i.test(text)) outcome = "EXPERIMENTAL_RESULT";
  else if (/asymptotic/i.test(text)) outcome = "ASYMPTOTIC_RESULT";
  else if (theoreticalOnly) outcome = "THEORETICAL_CRYPTOANALYSIS";
  else if (claim.parameterSetKnown && claim.parameterSet)
    outcome = "PARAMETER_SET_SPECIFIC_RESULT";
  else if (/assumption|hardness/i.test(text)) outcome = "SECURITY_ASSUMPTION_CHALLENGE";

  return {
    outcome,
    reducedRound,
    theoreticalOnly,
    implementationSideChannel,
    protocolLevel,
  };
}

/**
 * Normalize a claim without mutating durable state or expanding scientific scope.
 */
export function normalizeClaim(
  service: CvrCaseService,
  caseId: CvrId,
  claimId: CvrId,
): NormalizedClaimView {
  const agg = service.getCase(caseId);
  const claim = agg.claims[claimId];
  if (!claim || claim.caseId !== caseId) {
    throw new CvrDomainError("MISSING_RELATIONSHIP", `claim not in case: ${claimId}`);
  }

  const { category, warnings, outOfScope } = classifyPrimitive(claim);
  const inferred = inferOutcome(claim);
  const moreOut = [...outOfScope];
  const moreWarn = [...warnings];

  if (claim.parameterSetKnown && claim.parameterSet) {
    if (/ml[-_]?kem[-_]?512/i.test(claim.parameterSet)) {
      moreOut.push("ML-KEM-768", "ML-KEM-1024");
    } else if (/ml[-_]?kem[-_]?768/i.test(claim.parameterSet)) {
      moreOut.push("ML-KEM-512", "ML-KEM-1024");
    } else if (/ml[-_]?kem[-_]?1024/i.test(claim.parameterSet)) {
      moreOut.push("ML-KEM-512", "ML-KEM-768");
    }
    if (/ml[-_]?dsa[-_]?44/i.test(claim.parameterSet)) {
      moreOut.push("ML-DSA-65", "ML-DSA-87");
    } else if (/ml[-_]?dsa[-_]?65/i.test(claim.parameterSet)) {
      moreOut.push("ML-DSA-44", "ML-DSA-87");
    } else if (/ml[-_]?dsa[-_]?87/i.test(claim.parameterSet)) {
      moreOut.push("ML-DSA-44", "ML-DSA-65");
    }
  } else {
    moreWarn.push("parameter set unknown — refusing algorithm-wide generalization");
    moreOut.push("all unnamed parameter sets of this family");
  }

  if (inferred.reducedRound) {
    moreOut.push("full-round / full-parameter cryptanalysis");
    moreWarn.push("reduced-round result must not be treated as full break");
  }
  if (inferred.theoreticalOnly) {
    moreOut.push("practical deployment compromise");
    moreWarn.push("theoretical/asymptotic result is not a practical compromise");
  }
  if (inferred.implementationSideChannel) {
    moreOut.push("mathematical break of the underlying primitive");
  }

  return {
    claimId,
    claimVersion: claim.claimVersion ?? 1,
    primitiveCategory: category,
    construction: claim.construction,
    parameterSet: claim.parameterSetKnown ? claim.parameterSet : undefined,
    parameterSetKnown: claim.parameterSetKnown ?? false,
    operation: claim.construction,
    outcomeCategory: claim.outcomeCategory ?? inferred.outcome,
    reducedRound: inferred.reducedRound,
    theoreticalOnly: inferred.theoreticalOnly,
    implementationSideChannel: inferred.implementationSideChannel,
    protocolLevel: inferred.protocolLevel,
    warnings: moreWarn,
    outOfScope: [...new Set(moreOut)],
  };
}

export function normalizeAllClaims(
  service: CvrCaseService,
  caseId: CvrId,
  disclosureId?: CvrId,
): NormalizedClaimView[] {
  const agg = service.getCase(caseId);
  return Object.values(agg.claims)
    .filter((c) => !disclosureId || c.disclosureId === disclosureId)
    .map((c) => normalizeClaim(service, caseId, c.claimId));
}
