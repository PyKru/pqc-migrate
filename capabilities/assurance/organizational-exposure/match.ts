/**
 * Organizational asset matching — bind technical CryptographicScope to org inventory.
 *
 * Under PHASE_3_AUTHORIZED trust class LAB_SYNTHETIC_EXPLICITLY_UNTRUSTED:
 * - Synthetic / explicitly-untrusted fixtures may be matched
 * - INTEGRITY_VERIFIED inventory cannot produce org-authoritative conclusions
 *   while CRI-00 remains EXTERNAL_HOLD (owners unknown)
 *
 * Family-only matches never silently become exact organizational vulnerability.
 *
 * SoT after CRI-TRANSFORM-01-B70 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/organizational-exposure/match.ts` (compat re-export
 * retained at old path). Does not weaken evidence isolation / identity / auth,
 * rewrite verdicts, reopen CRI-00 EXTERNAL_HOLD, or invent ACCEPTED_RISK owners.
 */
import { createHash } from "node:crypto";
import { CvrDomainError } from "../errors";
import type { CvrCaseService } from "../service";
import type { CryptographicScope, CvrId } from "../types";
import {
  PHASE3_AUTHORIZED_TRUST_CLASS,
  PHASE3_CRI00_DISPOSITION,
  PHASE3_ORG_AUTHORITATIVE_CONFIRMED_STATE,
} from "../phase-3-authorization";
import type {
  OrgAssetInput,
  OrgAssetMatch,
  OrgMatchQuality,
  OrgMatchRunResult,
} from "./types";

function matchId(
  caseId: string,
  scopeId: string,
  assetId: string,
  quality: string,
): string {
  return createHash("sha256")
    .update(`org-match|${caseId}|${scopeId}|${assetId}|${quality}`)
    .digest("hex")
    .slice(0, 28);
}

function norm(value: string | undefined): string | undefined {
  return value?.trim().toLowerCase() || undefined;
}

function tokensOverlap(a?: string, b?: string): boolean {
  const na = norm(a);
  const nb = norm(b);
  if (!na || !nb) return false;
  return na === nb || na.includes(nb) || nb.includes(na);
}

function resolveMatchQuality(
  scope: CryptographicScope,
  asset: OrgAssetInput,
): { quality: OrgMatchQuality; rationale: string[]; unresolved: string[] } {
  const rationale: string[] = [];
  const unresolved: string[] = [];

  const scopeParam = scope.parameterSet;
  const scopeFamily =
    scope.algorithmVariant ?? scope.primitive ?? scope.construction;
  const assetParam = asset.parameterSet;
  const assetFamily = asset.algorithmFamily ?? asset.primitive;

  if (scopeParam && assetParam && tokensOverlap(scopeParam, assetParam)) {
    rationale.push(`Exact parameter-set token overlap: ${scopeParam} ↔ ${assetParam}`);
    return { quality: "EXACT", rationale, unresolved };
  }

  if (scopeParam && assetParam && !tokensOverlap(scopeParam, assetParam)) {
    if (tokensOverlap(scopeFamily, assetFamily)) {
      rationale.push(
        `Family overlap with parameter mismatch (scope=${scopeParam}, asset=${assetParam}) — fail closed from EXACT`,
      );
      unresolved.push("Parameter-set mismatch under same family");
      return { quality: "PARTIAL_PARAMS", rationale, unresolved };
    }
    rationale.push("No family or parameter overlap");
    return { quality: "NONE", rationale, unresolved };
  }

  if (tokensOverlap(scopeFamily, assetFamily)) {
    rationale.push(
      `Family-only match (${scopeFamily} ↔ ${assetFamily}) — never elevates to confirmed org vulnerability alone`,
    );
    unresolved.push("Missing exact parameter-set on scope and/or asset");
    return { quality: "FAMILY_ONLY", rationale, unresolved };
  }

  if (!scopeParam && !scopeFamily) {
    unresolved.push("Technical scope lacks parameter set and family tokens");
    return { quality: "UNKNOWN", rationale, unresolved };
  }

  rationale.push("No organizational asset token overlap");
  return { quality: "NONE", rationale, unresolved };
}

function assertLabInventoryAllowed(asset: OrgAssetInput): {
  allowed: boolean;
  trustClass: OrgAssetMatch["trustClass"];
  note?: string;
} {
  if (
    asset.inventoryTrust === "SYNTHETIC_FIXTURE" ||
    asset.inventoryTrust === "EXPLICITLY_UNTRUSTED"
  ) {
    return { allowed: true, trustClass: PHASE3_AUTHORIZED_TRUST_CLASS };
  }
  if (asset.inventoryTrust === "INTEGRITY_VERIFIED") {
    return {
      allowed: false,
      trustClass: "INTEGRITY_TRUSTED_BLOCKED",
      note: `${PHASE3_ORG_AUTHORITATIVE_CONFIRMED_STATE}: CRI-00=${PHASE3_CRI00_DISPOSITION}; integrity-verified inventory cannot yield org-authoritative Phase 3 conclusions while owners remain unknown`,
    };
  }
  return {
    allowed: false,
    trustClass: "INTEGRITY_TRUSTED_BLOCKED",
    note: "Unknown inventory trust — fail closed under Phase 3 lab authorization class",
  };
}

export interface MatchOrgAssetsInput {
  caseId: CvrId;
  scopeId: CvrId;
  assets: OrgAssetInput[];
  matchedAt?: string;
}

/**
 * Match one technical scope against organizational inventory inputs.
 */
export function matchOrganizationalAssets(
  service: CvrCaseService,
  input: MatchOrgAssetsInput,
): OrgMatchRunResult {
  const agg = service.getCase(input.caseId);
  const scope = agg.scopes[input.scopeId];
  if (!scope) {
    throw new CvrDomainError(
      "ENTITY_NOT_FOUND",
      `scope not found: ${input.scopeId}`,
      { caseId: input.caseId, scopeId: input.scopeId },
    );
  }
  if (!agg.claims[scope.claimId]) {
    throw new CvrDomainError(
      "MISSING_RELATIONSHIP",
      `scope.claimId missing on case: ${scope.claimId}`,
    );
  }

  const matchedAt = input.matchedAt ?? new Date().toISOString();
  const matches: OrgAssetMatch[] = [];
  const notes: string[] = [
    "Technical applicability ≠ organizational exposure.",
    `Authorized trust class=${PHASE3_AUTHORIZED_TRUST_CLASS}.`,
    `CRI-00 disposition=${PHASE3_CRI00_DISPOSITION} (EXTERNAL_HOLD).`,
  ];
  let blockedIntegrityTrustedAttempts = 0;

  for (const asset of input.assets) {
    const gate = assertLabInventoryAllowed(asset);
    if (!gate.allowed) {
      blockedIntegrityTrustedAttempts += 1;
      if (gate.note) notes.push(`${asset.assetId}: ${gate.note}`);
      continue;
    }

    const { quality, rationale, unresolved } = resolveMatchQuality(scope, asset);
    if (quality === "NONE") {
      continue;
    }

    matches.push({
      matchId: matchId(input.caseId, scope.scopeId, asset.assetId, quality),
      caseId: input.caseId,
      claimId: scope.claimId,
      scopeId: scope.scopeId,
      assetId: asset.assetId,
      matchQuality: quality,
      scopeConfidence: scope.scopeConfidence ?? "UNKNOWN",
      inventoryTrust: asset.inventoryTrust,
      trustClass: PHASE3_AUTHORIZED_TRUST_CLASS,
      rationale,
      unresolvedQuestions: unresolved,
      orgAuthoritative: false,
      matchedAt,
    });
  }

  return {
    matches,
    blockedIntegrityTrustedAttempts,
    trustClass: PHASE3_AUTHORIZED_TRUST_CLASS,
    notes,
  };
}
