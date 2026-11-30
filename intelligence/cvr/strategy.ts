/**
 * Primitive-class-aware transition strategy for Emergency CVR.
 *
 * Hard rules:
 * - Never recommend "turn on hybrid" as a universal fix.
 * - Hybrid KEM may help while investigating a *key-establishment* weakness.
 * - A hybrid KEM does not remediate a signature-scheme weakness (e.g. HAWK).
 * - Secondary/news rumors (including RSA-2048 claims) do not become confirmed subjects.
 */

import type { CryptographicFinding } from "../types";
import {
  getPrimitive,
  resolvePrimitiveByName,
  type PrimitiveRecord,
} from "../knowledge/registry";
import type {
  CvrClaimVerification,
  CvrTransitionStrategy,
  PrimitiveRoleClass,
  TransitionStrategyKind,
} from "./types";

export function roleClassForPrimitive(
  prim: PrimitiveRecord | undefined,
): PrimitiveRoleClass {
  if (!prim) return "unknown";
  switch (prim.primitiveType) {
    case "kem":
      return "kem";
    case "signature":
      return "signature";
    case "hybrid":
      return "hybrid-kem";
    case "key-exchange":
      return "key-exchange";
    case "public-key-encryption":
      return "classical-asymmetric";
    case "symmetric":
    case "mac":
    case "hash":
      return "symmetric";
    default:
      return "unknown";
  }
}

export function roleClassForFinding(finding: CryptographicFinding): PrimitiveRoleClass {
  const classes = new Set<PrimitiveRoleClass>();
  for (const rel of finding.relationships) {
    if (rel.targetKind === "primitive") {
      classes.add(roleClassForPrimitive(getPrimitive(rel.targetId)));
    }
  }
  if (classes.has("signature")) return "signature";
  if (classes.has("hybrid-kem")) return "hybrid-kem";
  if (classes.has("kem")) return "kem";
  if (classes.has("key-exchange")) return "key-exchange";
  if (classes.has("classical-asymmetric")) return "classical-asymmetric";
  if (classes.has("symmetric")) return "symmetric";
  // Heuristic from title/summary when relationships are sparse
  const blob = `${finding.title} ${finding.summary}`.toLowerCase();
  if (/hawk|ml-dsa|dilithium|slh-dsa|sphincs|signature/.test(blob)) {
    return "signature";
  }
  if (/ml-kem|kyber|kem|key.?encapsul|key.?establish/.test(blob)) {
    return "kem";
  }
  return "unknown";
}

export function verifyClaim(finding: CryptographicFinding): CvrClaimVerification {
  const primitiveIds: string[] = [];
  const parameterSetIds: string[] = [];
  const assumptionIds: string[] = [];
  for (const rel of finding.relationships) {
    if (rel.targetKind === "primitive") primitiveIds.push(rel.targetId);
    if (rel.targetKind === "parameter-set") parameterSetIds.push(rel.targetId);
    if (rel.targetKind === "assumption") assumptionIds.push(rel.targetId);
  }
  const roleClass = roleClassForFinding(finding);
  const excludes: string[] = [];
  const uncertainty: string[] = [...finding.confidence.rationale];

  // RSA-2048 rumor discipline: unless the finding explicitly targets RSA, exclude it.
  const targetsRsa = primitiveIds.includes("prim-rsa") ||
    finding.relationships.some((r) => /rsa/i.test(r.targetId));
  if (!targetsRsa) {
    excludes.push(
      "RSA-2048 is not the confirmed subject of this finding unless explicitly targeted — circulating RSA-break rumors must not be imported as scope.",
    );
  }

  if (finding.sourceReferences.some((s) => s.isSecondaryReporting)) {
    uncertainty.push(
      "Finding retained secondary source lineage; secondary reporting alone cannot establish a verified break.",
    );
  }
  if (!finding.attackModel.demonstrated) {
    uncertainty.push("Attack is not marked demonstrated against production parameter sets.");
  }
  if (finding.attackModel.asymptotic && !finding.attackModel.concrete) {
    uncertainty.push("Asymptotic-only result — concrete costs unknown.");
  }
  if (finding.status === "UNASSESSED" || finding.status === "CLAIM_EXTRACTED") {
    uncertainty.push(`Research status is ${finding.status}; independent corroboration not complete.`);
  }

  return {
    findingId: finding.id,
    title: finding.title,
    findingType: finding.findingType,
    status: finding.status,
    primitiveIds: [...new Set(primitiveIds)],
    parameterSetIds: [...new Set(parameterSetIds)],
    assumptionIds: [...new Set(assumptionIds)],
    roleClass,
    attackDemonstrated: finding.attackModel.demonstrated,
    attackConcrete: finding.attackModel.concrete,
    attackAsymptotic: finding.attackModel.asymptotic,
    scientificConfidence: finding.confidence.level,
    uncertaintyNotes: uncertainty,
    excludesAsConfirmedSubject: excludes,
  };
}

function strategyForRole(
  finding: CryptographicFinding,
  claim: CvrClaimVerification,
): CvrTransitionStrategy {
  const baseProhibitions = [
    "Never recommend enabling hybrid cryptography as a universal fix for every cryptographic finding.",
    "Do not treat CIRG formation, secondary news, or rumor cycles as proof that a deployed algorithm is broken.",
  ];

  if (
    finding.status === "UNASSESSED" ||
    finding.findingType === "unknown" ||
    claim.roleClass === "unknown"
  ) {
    return {
      findingId: finding.id,
      roleClass: claim.roleClass,
      kind: "investigate-unknown-scope",
      rationale: [
        "Exact primitive/parameter scope is not established with production confidence.",
        "Preserve sources, map possible inventory hits as UNKNOWN/REQUIRES_EXPERT_REVIEW, and wait for primary technical detail.",
      ],
      prohibitions: [
        ...baseProhibitions,
        "Do not authorize estate-wide algorithm cutover from secondary reporting alone.",
      ],
      recommendedActions: [
        "Preserve original sources and timestamps.",
        "Obtain primary paper/advisory and expert disposition.",
        "Inventory PQ KEMs, signatures, hybrids, and classical algorithms separately.",
      ],
      interoperabilityNotes: [],
      rollbackNotes: ["No change authorized — nothing to roll back."],
    };
  }

  if (
    !claim.attackDemonstrated ||
    finding.findingType === "mathematical-cryptanalysis" ||
    finding.confidence.level === "low" ||
    finding.confidence.level === "unknown"
  ) {
    // Expert path still branches by role for planning readiness
    if (claim.roleClass === "signature") {
      return {
        findingId: finding.id,
        roleClass: "signature",
        kind: "expert-review-before-change",
        rationale: [
          "Signature-scheme finding requires expert confirmation before trust-chain changes.",
          "Examine signature verification, software signing, certificates, and replacement signature algorithms — not KEM hybridization.",
        ],
        prohibitions: [
          ...baseProhibitions,
          "A hybrid KEM does not remediate a signature vulnerability.",
          "Do not substitute ML-KEM hybrid enablement for signature replacement analysis.",
        ],
        recommendedActions: [
          "obtain-expert-review",
          "Inventory certificateSignatureAlgorithm / negotiatedSignatureScheme / code-signing uses.",
          "Identify approved replacement signatures (e.g. ML-DSA / SLH-DSA niches) only after scope confirmation.",
        ],
        interoperabilityNotes: [
          "Dual-sign / hybrid-sign may be considered for transition once a replacement signature is chosen — that is not hybrid KEM.",
        ],
        rollbackNotes: [
          "Retain prior trust anchors until verification of replacement signatures succeeds.",
        ],
      };
    }
    if (claim.roleClass === "kem" || claim.roleClass === "hybrid-kem") {
      const kind: TransitionStrategyKind =
        claim.roleClass === "hybrid-kem"
          ? "review-hybrid-construction"
          : "hybrid-kem-while-investigating";
      return {
        findingId: finding.id,
        roleClass: claim.roleClass,
        kind,
        rationale: [
          claim.roleClass === "hybrid-kem"
            ? "Finding touches a hybrid KEM construction — review which component is implicated before changing combiners."
            : "For a post-quantum key-establishment weakness under investigation, a hybrid KEM (classical + alternate/stronger PQ) may be appropriate while research continues.",
          "Scientific confidence remains separate from organizational urgency.",
        ],
        prohibitions: [
          ...baseProhibitions,
          claim.roleClass === "hybrid-kem"
            ? "If the PQ component of an existing hybrid is implicated, do not treat 'more hybrid' as automatically safe — review construction."
            : "Hybrid KEM is transition-only and algorithm-specific — not a blanket estate policy.",
        ],
        recommendedActions: [
          "obtain-expert-review",
          "Map negotiatedKeyExchange / selectedKeyExchangeGroup / ML-KEM parameter sets.",
          claim.roleClass === "kem"
            ? "Model hybrid KEM only for key-establishment paths implicated by this finding."
            : "review-hybrid-construction for implicated hybrid deployments.",
        ],
        interoperabilityNotes: [
          "Not every algorithm has a safe hybrid mode; validate provider interop before cutover.",
        ],
        rollbackNotes: [
          "Preserve classical-only and prior hybrid configs until post-change negotiation verifies.",
        ],
      };
    }
  }

  if (claim.roleClass === "signature") {
    return {
      findingId: finding.id,
      roleClass: "signature",
      kind: claim.attackDemonstrated ? "replace-signature" : "expert-review-before-change",
      rationale: [
        "Signature vulnerability response: verification paths, trust chains, software signing, certificates, replacement signatures.",
      ],
      prohibitions: [
        ...baseProhibitions,
        "A hybrid KEM does not solve a signature vulnerability.",
        "reject-universal-hybrid",
      ],
      recommendedActions: [
        "replace-algorithm / reissue-certificates as applicable after authorization",
        "validate-provider-interop for replacement signature algorithms",
        "Confirm old signature materials are no longer accepted where required",
      ],
      interoperabilityNotes: [
        "Hybrid/dual-sign is a signature transition technique — distinct from hybrid KEM.",
      ],
      rollbackNotes: [
        "Keep prior signing keys/certs until independent validation of replacements.",
      ],
    };
  }

  if (claim.roleClass === "kem") {
    return {
      findingId: finding.id,
      roleClass: "kem",
      kind: claim.attackDemonstrated ? "replace-kem" : "hybrid-kem-while-investigating",
      rationale: [
        "Key-establishment finding: hybrid KEM may bridge investigation; replacement KEM / parameter-set change after confirmed scope.",
      ],
      prohibitions: baseProhibitions,
      recommendedActions: [
        claim.attackDemonstrated
          ? "replace-algorithm or change-parameter-set for implicated KEMs"
          : "Consider hybrid KEM only on implicated key-establishment paths while investigating",
        "validate-provider-interop",
      ],
      interoperabilityNotes: [
        "Do not assume every hybrid combination is interoperable across providers.",
      ],
      rollbackNotes: ["Retain prior KEX configs until negotiation evidence is verified."],
    };
  }

  if (claim.roleClass === "hybrid-kem") {
    return {
      findingId: finding.id,
      roleClass: "hybrid-kem",
      kind: "review-hybrid-construction",
      rationale: [
        "Hybrid construction itself is in scope — identify which component fails before changing strategy.",
      ],
      prohibitions: [
        ...baseProhibitions,
        "Do not blindly 'enable hybrid' when hybrid is already deployed and implicated.",
      ],
      recommendedActions: [
        "review-hybrid-construction",
        "replace or strengthen the implicated component",
      ],
      interoperabilityNotes: [],
      rollbackNotes: ["Document combiner and component versions for recovery."],
    };
  }

  return {
    findingId: finding.id,
    roleClass: claim.roleClass,
    kind: "preserve-and-monitor",
    rationale: ["No automatic transition strategy selected for this role class."],
    prohibitions: baseProhibitions,
    recommendedActions: ["monitor-pending-research"],
    interoperabilityNotes: [],
    rollbackNotes: [],
  };
}

export function selectTransitionStrategies(
  findings: CryptographicFinding[],
): { claims: CvrClaimVerification[]; strategies: CvrTransitionStrategy[] } {
  const claims = findings.map(verifyClaim);
  const strategies = findings.map((f, i) => strategyForRole(f, claims[i]!));
  return { claims, strategies };
}

/** True when a strategy wrongly treats hybrid KEM as fixing signatures — used in tests. */
export function strategyRejectsUniversalHybrid(s: CvrTransitionStrategy): boolean {
  return (
    s.prohibitions.some((p) => /universal fix|hybrid KEM does not/i.test(p)) ||
    s.kind === "reject-universal-hybrid" ||
    (s.roleClass === "signature" &&
      s.kind !== "hybrid-kem-while-investigating" &&
      !s.recommendedActions.some((a) => /hybrid.?kem/i.test(a)))
  );
}

export function resolveNamedRole(name: string): PrimitiveRoleClass {
  return roleClassForPrimitive(resolvePrimitiveByName(name));
}
