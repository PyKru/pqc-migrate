/**
 * Inventory impact matching against discovery CryptographicAsset observations.
 * Preserves observation kind / detection category / environment boundaries.
 */

import { createHash } from "node:crypto";
import type { CryptographicAsset } from "../discovery/types";
import type { CryptographicFinding, InventoryMatch, RelationshipStrength } from "./types";
import {
  assumptionsForPrimitive,
  getParameterSet,
  getPrimitive,
  resolveParameterSet,
  resolvePrimitiveByName,
} from "./knowledge/registry";

function matchId(findingId: string, assetId: string, rule: string): string {
  return createHash("sha256")
    .update(`match|${findingId}|${assetId}|${rule}`)
    .digest("hex")
    .slice(0, 24);
}

function tokensForProperty(
  asset: CryptographicAsset,
  property: string,
): string[] {
  switch (property) {
    case "negotiatedKeyExchange":
      return [asset.negotiatedKeyExchange, asset.parameterSet].filter(
        (x): x is string => Boolean(x),
      );
    case "selectedKeyExchangeGroup":
      return [asset.selectedKeyExchangeGroup].filter((x): x is string => Boolean(x));
    case "certificatePublicKeyAlgorithm":
      return [
        asset.certificatePublicKeyAlgorithm,
        // Legacy: algorithm only when it means certificate public key
        asset.metadata?.algorithmMeaning === "certificate-public-key"
          ? asset.algorithm
          : undefined,
      ].filter((x): x is string => Boolean(x));
    case "certificateSignatureAlgorithm":
      return [asset.signatureAlgorithm].filter((x): x is string => Boolean(x));
    case "negotiatedSignatureScheme":
      return [asset.negotiatedSignatureScheme].filter((x): x is string => Boolean(x));
    case "offeredKeyExchangeGroups":
      return asset.offeredKeyExchangeGroups ?? [];
    case "parameterSet":
      return [asset.parameterSet].filter((x): x is string => Boolean(x));
    case "algorithm":
      return [asset.algorithm, asset.algorithmFamily].filter((x): x is string => Boolean(x));
    default:
      return [];
  }
}

/**
 * Default token set for unconstrained relationships.
 * Includes negotiated KEX, cert PK, cert signature, parameter set — not offered groups.
 */
function assetAlgoTokens(asset: CryptographicAsset): string[] {
  return [
    asset.negotiatedKeyExchange,
    asset.selectedKeyExchangeGroup,
    asset.certificatePublicKeyAlgorithm,
    asset.algorithm,
    asset.signatureAlgorithm,
    asset.negotiatedSignatureScheme,
    asset.parameterSet,
    asset.algorithmFamily,
  ].filter((x): x is string => Boolean(x));
}

function isWeakEvidence(asset: CryptographicAsset): boolean {
  if (asset.observationKind === "INFERRED" || asset.observationKind === "UNKNOWN") return true;
  if (
    asset.detectionCategory === "COMMENT_MATCH" ||
    asset.detectionCategory === "STRING_LITERAL_MATCH"
  ) {
    return true;
  }
  return false;
}

function isCapabilityOnly(asset: CryptographicAsset): boolean {
  return (
    asset.assetType === "dependency" &&
    (Boolean(asset.metadata?.capabilityOnly === "true") ||
      (asset.observationKind === "INFERRED" &&
        (asset.detectionCategory === "IMPORT_DETECTED" ||
          asset.detectionCategory === "API_REFERENCE_DETECTED" ||
          !asset.detectionCategory)))
  );
}

interface PartialMatch {
  rule: string;
  strength: RelationshipStrength;
  rationale: string;
  matchedPrimitive?: string;
  matchedParameterSet?: string;
  matchedAssumption?: string;
  unresolved: string[];
  confidenceLevel: "high" | "medium" | "low" | "unknown";
  confidenceRationale: string[];
}

function evaluateFindingAgainstAsset(
  finding: CryptographicFinding,
  asset: CryptographicAsset
): PartialMatch | null {
  const unresolved: string[] = [];
  const confidenceRationale: string[] = [];
  // Retracted findings still match so reassessment can record NOT_AFFECTED transitions.

  for (const rel of finding.relationships) {
    if (rel.strength === "NOT_APPLICABLE") continue;

    if (rel.targetKind === "primitive") {
      const prim = getPrimitive(rel.targetId);
      if (!prim) continue;
      const tokens = rel.inventoryProperty
        ? tokensForProperty(asset, rel.inventoryProperty)
        : assetAlgoTokens(asset);
      const hit = tokens.some((t) => resolvePrimitiveByName(t)?.primitiveId === prim.primitiveId);
      if (!hit) continue;

      // Parameter-set specific relationships take precedence when present
      const paramRels = finding.relationships.filter(
        (r) => r.targetKind === "parameter-set" && r.strength !== "NOT_APPLICABLE"
      );
      let matchedParameterSet: string | undefined;
      let paramMismatch = false;
      let paramUnknown = false;

      if (paramRels.length > 0) {
        const assetParam =
          asset.parameterSet ??
          (asset.keySize ? `${asset.algorithmFamily ?? asset.algorithm}-${asset.keySize}` : undefined);
        if (!assetParam) {
          paramUnknown = true;
          unresolved.push("Asset parameter set not observed; cannot confirm parameter-specific applicability.");
        } else {
          const assetPs = resolveParameterSet(prim.primitiveId, assetParam);
          const matchingParam = paramRels.find((pr) => {
            const ps = getParameterSet(pr.targetId);
            return (
              ps &&
              (ps.parameterSetId === assetPs?.parameterSetId ||
                (assetPs && ps.name.toLowerCase() === assetPs.name.toLowerCase()))
            );
          });
          if (matchingParam) {
            matchedParameterSet = matchingParam.targetId;
          } else {
            // Check if any param rel is DIRECTLY_AFFECTS a different set
            const directOther = paramRels.some(
              (pr) => pr.strength === "DIRECTLY_AFFECTS" || pr.strength === "MAY_AFFECT"
            );
            if (directOther) {
              paramMismatch = true;
            }
          }
        }
      }

      if (paramMismatch) {
        return {
          rule: "primitive-match-parameter-mismatch",
          strength: "NOT_APPLICABLE",
          rationale: `${rel.rationale} Asset primitive matches ${prim.name}, but observed parameter set is outside the finding's affected sets.`,
          matchedPrimitive: prim.primitiveId,
          unresolved: [
            "Parameter-set mismatch: finding does not claim applicability to this parameter set.",
          ],
          confidenceLevel: "medium",
          confidenceRationale: [
            "Primitive matched; parameter set explicitly out of scope for this finding.",
          ],
        };
      }

      if (isCapabilityOnly(asset)) {
        return {
          rule: "dependency-capability-without-usage",
          strength: "MAY_AFFECT",
          rationale: `${rel.rationale} Dependency/capability presence does not prove active usage.`,
          matchedPrimitive: prim.primitiveId,
          matchedParameterSet,
          unresolved: [
            ...unresolved,
            "Dependency advertises capability; no confirmed negotiated/runtime usage.",
          ],
          confidenceLevel: "low",
          confidenceRationale: ["Capability-only dependency match."],
        };
      }

      if (isWeakEvidence(asset)) {
        return {
          rule: "weak-observation-primitive",
          strength: "MAY_AFFECT",
          rationale: `${rel.rationale} Matched via weak observation (${asset.observationKind}${asset.detectionCategory ? `/${asset.detectionCategory}` : ""}).`,
          matchedPrimitive: prim.primitiveId,
          matchedParameterSet,
          unresolved: [
            ...unresolved,
            "Observation is not direct runtime usage; active exposure unconfirmed.",
          ],
          confidenceLevel: "low",
          confidenceRationale: [
            "Algorithm token present under weak evidence category.",
          ],
        };
      }

      const strength: RelationshipStrength =
        paramUnknown ? "MAY_AFFECT" : rel.strength === "DIRECTLY_AFFECTS" ? "DIRECTLY_AFFECTS" : rel.strength;

      confidenceRationale.push(`Primitive ${prim.name} matched on asset ${asset.assetId}.`);
      if (matchedParameterSet) confidenceRationale.push(`Parameter set ${matchedParameterSet} matched.`);
      if (paramUnknown) confidenceRationale.push("Parameter set unknown.");

      return {
        rule: matchedParameterSet
          ? "primitive-and-parameter-match"
          : paramUnknown
            ? "primitive-match-parameter-unknown"
            : "primitive-match",
        strength,
        rationale: rel.rationale,
        matchedPrimitive: prim.primitiveId,
        matchedParameterSet,
        unresolved,
        confidenceLevel: matchedParameterSet ? "high" : paramUnknown ? "low" : "medium",
        confidenceRationale,
      };
    }

    if (rel.targetKind === "assumption") {
      const tokens = assetAlgoTokens(asset);
      for (const t of tokens) {
        const prim = resolvePrimitiveByName(t);
        if (!prim) continue;
        const assumps = assumptionsForPrimitive(prim.primitiveId);
        if (assumps.some((a) => a.assumptionId === rel.targetId)) {
          return {
            rule: "assumption-via-primitive",
            strength: rel.strength === "DIRECTLY_AFFECTS" ? "SHARES_ASSUMPTION" : rel.strength,
            rationale: `${rel.rationale} Asset uses ${prim.name}, which depends on this assumption.`,
            matchedPrimitive: prim.primitiveId,
            matchedAssumption: rel.targetId,
            unresolved: [
              "Assumption-level match does not prove the concrete attack applies to this deployment.",
            ],
            confidenceLevel: "low",
            confidenceRationale: [
              "Shared mathematical assumption only; practical applicability unresolved.",
            ],
          };
        }
      }
    }

    if (rel.targetKind === "implementation") {
      const implName = rel.targetId.toLowerCase();
      const hay = [
        asset.sourceLocation,
        asset.metadata?.packageName,
        asset.metadata?.provider,
        asset.subject,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (hay.includes(implName) || (asset.metadata?.packageName ?? "").toLowerCase() === implName) {
        return {
          rule: "implementation-specific",
          strength: "IMPLEMENTATION_SPECIFIC",
          rationale: rel.rationale,
          unresolved: isWeakEvidence(asset)
            ? ["Implementation name matched under weak observation evidence."]
            : [],
          confidenceLevel: isWeakEvidence(asset) ? "low" : "medium",
          confidenceRationale: ["Implementation/package string match."],
        };
      }
    }

    if (rel.targetKind === "protocol") {
      const proto = (asset.protocol ?? "").toLowerCase();
      if (proto && (rel.targetId.toLowerCase().includes(proto) || proto.includes(rel.targetId.toLowerCase()))) {
        // Advertised vs negotiated
        if (asset.metadata?.negotiated === "false" || asset.metadata?.advertisedOnly === "true") {
          return {
            rule: "protocol-advertised-not-negotiated",
            strength: "MAY_AFFECT",
            rationale: `${rel.rationale} Protocol support advertised but not observed as negotiated.`,
            unresolved: ["Advertised support ≠ negotiated session."],
            confidenceLevel: "low",
            confidenceRationale: ["Advertised-only protocol match."],
          };
        }
        return {
          rule: "protocol-match",
          strength: "PROTOCOL_DEPENDENCY",
          rationale: rel.rationale,
          unresolved: [],
          confidenceLevel: "medium",
          confidenceRationale: ["Protocol field matched."],
        };
      }
    }

    if (rel.targetKind === "parameter-set") {
      const ps = getParameterSet(rel.targetId);
      if (!ps) continue;
      const prim = getPrimitive(ps.primitiveId);
      const tokens = assetAlgoTokens(asset);
      const primHit = tokens.some(
        (t) => resolvePrimitiveByName(t)?.primitiveId === ps.primitiveId
      );
      if (!primHit) continue;
      const assetPs = resolveParameterSet(
        ps.primitiveId,
        asset.parameterSet ?? String(asset.keySize ?? "")
      );
      if (assetPs?.parameterSetId === ps.parameterSetId) {
        // Exact parameter identity still cannot upgrade weak/capability-only evidence.
        if (isCapabilityOnly(asset)) {
          return {
            rule: "dependency-capability-without-usage",
            strength: "MAY_AFFECT",
            rationale: `${rel.rationale} Parameter set matches, but dependency capability without active usage cannot confirm exposure.`,
            matchedPrimitive: prim?.primitiveId,
            matchedParameterSet: ps.parameterSetId,
            unresolved: [
              "Dependency advertises capability; no confirmed negotiated/runtime usage.",
            ],
            confidenceLevel: "low",
            confidenceRationale: [
              "Exact parameter set under capability-only dependency evidence.",
            ],
          };
        }
        if (isWeakEvidence(asset)) {
          return {
            rule: "weak-observation-primitive",
            strength: "MAY_AFFECT",
            rationale: `${rel.rationale} Parameter set token matched under weak observation evidence.`,
            matchedPrimitive: prim?.primitiveId,
            matchedParameterSet: ps.parameterSetId,
            unresolved: [
              "Observation is not direct runtime usage; active exposure unconfirmed.",
            ],
            confidenceLevel: "low",
            confidenceRationale: [
              "Exact parameter set under weak inventory evidence.",
            ],
          };
        }
        return {
          rule: "parameter-set-direct",
          strength: rel.strength,
          rationale: rel.rationale,
          matchedPrimitive: prim?.primitiveId,
          matchedParameterSet: ps.parameterSetId,
          unresolved: [],
          confidenceLevel: "high",
          confidenceRationale: ["Exact parameter set match."],
        };
      }
    }
  }

  return null;
}

export function matchFindingsToInventory(
  findings: CryptographicFinding[],
  assets: CryptographicAsset[]
): InventoryMatch[] {
  const matches: InventoryMatch[] = [];

  for (const finding of findings) {
    for (const asset of assets) {
      const partial = evaluateFindingAgainstAsset(finding, asset);
      if (!partial) continue;
      matches.push({
        matchId: matchId(finding.id, asset.assetId, partial.rule),
        findingId: finding.id,
        assetId: asset.assetId,
        observationIds: [...asset.observationIds],
        matchingRule: partial.rule,
        rationale: partial.rationale,
        relationshipStrength: partial.strength,
        matchedPrimitive: partial.matchedPrimitive,
        matchedParameterSet: partial.matchedParameterSet,
        matchedAssumption: partial.matchedAssumption,
        observationKind: asset.observationKind,
        detectionCategory: asset.detectionCategory,
        environment: asset.environment,
        confidence: {
          level: partial.confidenceLevel,
          rationale: partial.confidenceRationale,
        },
        unresolvedQuestions: partial.unresolved,
      });
    }
  }

  return matches.sort((a, b) => a.matchId.localeCompare(b.matchId));
}
