/**
 * CRI-ENGINEERING-12 — claim decision-content digests and mutation.
 * Decision-relevant edits invalidate dependent ACTIVE impact conclusions.
 * Presentation metadata (title/summary) does not.
 */
import { digestCanonical, newSrmId } from "./ids";
import { CriDomainError } from "./errors";
import type { CriResearchStore } from "./store";
import type {
  ClaimDimensionRecord,
  CorrectionEvent,
  ResearchClaim,
} from "./types";
import {
  actorLabel,
  requireResearchReviewer,
  type CriAuthContext,
} from "./operator-auth";

/** Fields that influence applicability / impact conclusions. */
export interface ClaimDecisionContent {
  algorithmFamilyId: string | null;
  problemFamilyId: string | null;
  parameterSetIds: string[];
  attackModelId: string | null;
  dimensions: Array<{
    code: string;
    epistemicState: string;
    assertionKind: string;
    value: string | null;
    assumptions: string[];
    limitations: string[];
    evidenceIds: string[];
  }>;
}

/** Presentation / non-semantic metadata (ignored by decision digest). */
export interface ClaimPresentationPatch {
  title?: string;
  summary?: string;
}

export interface ClaimDecisionPatch {
  algorithmFamilyId?: string | null;
  problemFamilyId?: string | null;
  parameterSetIds?: string[];
  attackModelId?: string | null;
  dimensions?: Array<{
    code: ClaimDimensionRecord["code"];
    epistemicState: ClaimDimensionRecord["epistemicState"];
    assertionKind?: ClaimDimensionRecord["assertionKind"];
    value?: string | null;
    assumptions?: string[];
    limitations?: string[];
    evidenceIds?: string[];
    /** Preserve id when replacing a dimension in-place. */
    id?: string;
  }>;
}

export function extractClaimDecisionContent(
  claim: ResearchClaim,
): ClaimDecisionContent {
  const dimensions = [...claim.dimensions]
    .map((d) => ({
      code: d.code,
      epistemicState: d.epistemicState,
      assertionKind: d.assertionKind,
      value: d.value ?? null,
      assumptions: [...(d.assumptions ?? [])].sort(),
      limitations: [...(d.limitations ?? [])].sort(),
      evidenceIds: [...(d.evidenceIds ?? [])].sort(),
    }))
    .sort((a, b) => a.code.localeCompare(b.code) || a.epistemicState.localeCompare(b.epistemicState));
  return {
    algorithmFamilyId: claim.algorithmFamilyId ?? null,
    problemFamilyId: claim.problemFamilyId ?? null,
    parameterSetIds: [...claim.parameterSetIds].sort(),
    attackModelId: claim.attackModelId ?? null,
    dimensions,
  };
}

export function claimDecisionContentDigest(claim: ResearchClaim): string {
  return digestCanonical(extractClaimDecisionContent(claim));
}

export function claimDecisionContentsEqual(
  a: ResearchClaim,
  b: ResearchClaim,
): boolean {
  return claimDecisionContentDigest(a) === claimDecisionContentDigest(b);
}

/**
 * Ensure claim has contentDigest / contentVersion populated (migration / ingest).
 */
export function ensureClaimContentDigest(claim: ResearchClaim): ResearchClaim {
  const digest = claimDecisionContentDigest(claim);
  if (!claim.contentDigest) {
    claim.contentDigest = digest;
  }
  if (claim.contentVersion == null || claim.contentVersion < 1) {
    claim.contentVersion = 1;
  }
  // If digest drifted without version bump (legacy mutate), keep digest authoritative
  if (claim.contentDigest !== digest) {
    claim.contentDigest = digest;
  }
  return claim;
}

function applyDecisionPatch(
  claim: ResearchClaim,
  patch: ClaimDecisionPatch,
): void {
  if (patch.algorithmFamilyId !== undefined) {
    claim.algorithmFamilyId = patch.algorithmFamilyId ?? undefined;
  }
  if (patch.problemFamilyId !== undefined) {
    claim.problemFamilyId = patch.problemFamilyId ?? undefined;
  }
  if (patch.parameterSetIds !== undefined) {
    claim.parameterSetIds = [...patch.parameterSetIds];
  }
  if (patch.attackModelId !== undefined) {
    claim.attackModelId = patch.attackModelId ?? undefined;
  }
  if (patch.dimensions !== undefined) {
    claim.dimensions = patch.dimensions.map((d, i) => ({
      id:
        d.id ??
        newSrmId("dimension", {
          seed: `${claim.id}:${d.code}:v${(claim.contentVersion ?? 1) + 1}:${i}`,
        }),
      code: d.code,
      epistemicState: d.epistemicState,
      assertionKind: d.assertionKind ?? "SOURCE_ASSERTION",
      value: d.value ?? null,
      assumptions: d.assumptions,
      limitations: d.limitations,
      evidenceIds: d.evidenceIds ?? [],
    }));
  }
}

export interface CorrectClaimResult {
  claim: ResearchClaim;
  decisionContentChanged: boolean;
  presentationChanged: boolean;
  priorContentDigest: string;
  newContentDigest: string;
  priorContentVersion: number;
  newContentVersion: number;
  invalidatedImpactIds: string[];
  invalidatedApplicabilityIds: string[];
  correction?: CorrectionEvent;
}

/**
 * Authoritative claim mutation API (ENG-12).
 * Decision-relevant edits bump contentVersion, update digest, and invalidate
 * dependent ACTIVE applicability + impact records (append-only history).
 * Presentation-only edits do not invalidate.
 */
export function correctClaimContent(
  store: CriResearchStore,
  input: {
    claimId: string;
    rationale: string;
    decision?: ClaimDecisionPatch;
    presentation?: ClaimPresentationPatch;
    seed?: string;
    /** ENG-15: research_reviewer + authorize required for claim mutation. */
    auth?: CriAuthContext;
  },
): CorrectClaimResult {
  requireResearchReviewer(
    input.auth ?? { role: "unauthenticated" },
  );
  const snap = store.get();
  const claim = snap.claims[input.claimId];
  if (!claim) throw new CriDomainError("NOT_FOUND", `claim ${input.claimId}`);
  if (claim.lifecycle !== "ACTIVE") {
    throw new CriDomainError(
      "LIFECYCLE_VIOLATION",
      `claim not ACTIVE (${claim.lifecycle})`,
    );
  }

  ensureClaimContentDigest(claim);
  const priorDigest = claim.contentDigest!;
  const priorVersion = claim.contentVersion ?? 1;

  if (!input.decision && !input.presentation) {
    throw new CriDomainError(
      "INVALID_ARGUMENT",
      "require decision and/or presentation patch",
    );
  }

  let decisionContentChanged = false;
  let presentationChanged = false;
  let correction: CorrectionEvent | undefined;
  const invalidatedImpactIds: string[] = [];
  const invalidatedApplicabilityIds: string[] = [];

  store.mutate((s) => {
    const now = new Date().toISOString();
    const c = s.claims[input.claimId];
    ensureClaimContentDigest(c);

    if (input.presentation) {
      if (
        input.presentation.title !== undefined &&
        input.presentation.title !== c.title
      ) {
        c.title = input.presentation.title;
        presentationChanged = true;
      }
      if (
        input.presentation.summary !== undefined &&
        input.presentation.summary !== c.summary
      ) {
        c.summary = input.presentation.summary;
        presentationChanged = true;
      }
    }

    if (input.decision) {
      const before = claimDecisionContentDigest(c);
      applyDecisionPatch(c, input.decision);
      const after = claimDecisionContentDigest(c);
      if (before !== after) {
        decisionContentChanged = true;
        c.contentVersion = (c.contentVersion ?? 1) + 1;
        c.contentDigest = after;
        c.updatedAt = now;

        // Invalidate ACTIVE applicability for this claim
        for (const det of Object.values(s.applicability)) {
          if (det.lifecycle !== "ACTIVE") continue;
          if (det.claimId !== input.claimId) continue;
          det.lifecycle = "INVALIDATED";
          det.invalidatedAt = now;
          det.invalidationReason = `Claim decision content changed: ${input.rationale}`;
          invalidatedApplicabilityIds.push(det.id);
        }

        // Invalidate ACTIVE impact for this claim only (not other claims)
        if (!s.impactRecords) s.impactRecords = {};
        if (!s.impactRuns) s.impactRuns = {};
        for (const rec of Object.values(s.impactRecords)) {
          if (rec.lifecycle !== "ACTIVE") continue;
          if (rec.claimId !== input.claimId) continue;
          rec.lifecycle = "INVALIDATED";
          rec.invalidatedAt = now;
          rec.invalidationReason = `Claim decision content changed (digest ${before.slice(0, 12)}→${after.slice(0, 12)}): ${input.rationale}`;
          invalidatedImpactIds.push(rec.id);
        }
        for (const run of Object.values(s.impactRuns)) {
          if (run.lifecycle !== "ACTIVE") continue;
          if (!run.claimIds.includes(input.claimId)) continue;
          // If run has other claims still current, still SUPERSEDE — reassessment required
          run.lifecycle = "SUPERSEDED";
        }

        const corrId = newSrmId("correction", {
          seed:
            input.seed ??
            `claim-correct:${input.claimId}:${priorVersion}:${c.contentVersion}`,
        });
        correction = {
          id: corrId,
          kind: "claim_content_correction",
          claimId: input.claimId,
          summary: input.rationale,
          createdAt: now,
          invalidatedApplicabilityIds: [
            ...invalidatedApplicabilityIds,
            ...invalidatedImpactIds,
          ],
        };
        s.corrections[corrId] = correction;

        store.appendHistory(s, {
          at: now,
          kind: "CLAIM_CONTENT_CORRECTED",
          summary: input.rationale,
          refs: {
            claimId: input.claimId,
            priorContentDigest: priorDigest,
            newContentDigest: after,
            priorContentVersion: String(priorVersion),
            newContentVersion: String(c.contentVersion),
            invalidatedImpacts: String(invalidatedImpactIds.length),
            actor: actorLabel(input.auth),
          },
        });
      } else {
        c.contentDigest = after;
      }
    }

    if (presentationChanged && !decisionContentChanged) {
      c.updatedAt = now;
      store.appendHistory(s, {
        at: now,
        kind: "CLAIM_PRESENTATION_UPDATED",
        summary: input.rationale,
        refs: {
          claimId: input.claimId,
          contentDigest: c.contentDigest!,
          actor: actorLabel(input.auth),
        },
      });
    }
  });

  const updated = store.get().claims[input.claimId]!;
  return {
    claim: updated,
    decisionContentChanged,
    presentationChanged,
    priorContentDigest: priorDigest,
    newContentDigest: updated.contentDigest!,
    priorContentVersion: priorVersion,
    newContentVersion: updated.contentVersion ?? priorVersion,
    invalidatedImpactIds,
    invalidatedApplicabilityIds,
    correction,
  };
}

/**
 * Fail-closed sweep: ACTIVE impact whose bound digest ≠ current claim digest
 * is INVALIDATED. Historical rows retained.
 */
export function reconcileStaleImpactAgainstClaims(
  store: CriResearchStore,
): string[] {
  const invalidated: string[] = [];
  store.mutate((s) => {
    const now = new Date().toISOString();
    if (!s.impactRecords) s.impactRecords = {};
    if (!s.impactRuns) s.impactRuns = {};
    const touchedRuns = new Set<string>();
    for (const claim of Object.values(s.claims)) {
      ensureClaimContentDigest(claim);
    }
    for (const rec of Object.values(s.impactRecords)) {
      if (rec.lifecycle !== "ACTIVE") continue;
      const claim = s.claims[rec.claimId];
      if (!claim) {
        rec.lifecycle = "INVALIDATED";
        rec.invalidatedAt = now;
        rec.invalidationReason = "Claim missing — impact cannot remain ACTIVE";
        invalidated.push(rec.id);
        touchedRuns.add(rec.assessmentRunId);
        continue;
      }
      const current = claimDecisionContentDigest(claim);
      claim.contentDigest = current;
      const bound = rec.claimContentDigest;
      if (!bound || bound !== current) {
        rec.lifecycle = "INVALIDATED";
        rec.invalidatedAt = now;
        rec.invalidationReason = bound
          ? `Stale claim content digest (bound=${bound.slice(0, 12)} current=${current.slice(0, 12)})`
          : `Missing claim content binding — fail-closed invalidation (current=${current.slice(0, 12)})`;
        invalidated.push(rec.id);
        touchedRuns.add(rec.assessmentRunId);
      }
    }
    for (const runId of touchedRuns) {
      const run = s.impactRuns[runId];
      if (run && run.lifecycle === "ACTIVE") run.lifecycle = "SUPERSEDED";
    }
    if (invalidated.length) {
      store.appendHistory(s, {
        at: now,
        kind: "IMPACT_STALE_RECONCILED",
        summary: `Invalidated ${invalidated.length} stale impact record(s) against claim digests`,
        refs: { count: String(invalidated.length) },
      });
    }
  });
  return invalidated;
}
