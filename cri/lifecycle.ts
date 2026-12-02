/**
 * Evidence lifecycle — dependency tracking and invalidation.
 * Historical records are preserved (lifecycle flags; no silent deletion).
 */
import { sourceHasLiveBrokerVerifiedCustody } from "./broker-custody-receipt";
import { newSrmId } from "./ids";
import { CriDomainError } from "./errors";
import type { CriResearchStore } from "./store";
import type {
  CorrectionEvent,
  EvidenceLink,
  EvidenceLinkKind,
  TrustClass,
} from "./types";

/** Trust classes that may support a trusted APPLICABLE practical conclusion. */
export const APPLICABLE_ELIGIBLE_TRUST: ReadonlySet<TrustClass> = new Set([
  "INTEGRITY_VERIFIED",
  "REVIEW_ATTESTED",
]);

/** Invalidate ENG-10 impact records for claims (in-place on snapshot). */
function invalidateImpactOnSnapshot(
  s: ReturnType<CriResearchStore["get"]>,
  claimIds: Set<string>,
  reason: string,
  now: string,
): string[] {
  const invalidated: string[] = [];
  if (!s.impactRecords) s.impactRecords = {};
  if (!s.impactRuns) s.impactRuns = {};
  for (const rec of Object.values(s.impactRecords)) {
    if (rec.lifecycle !== "ACTIVE") continue;
    if (!claimIds.has(rec.claimId)) continue;
    rec.lifecycle = "INVALIDATED";
    rec.invalidatedAt = now;
    rec.invalidationReason = reason;
    invalidated.push(rec.id);
  }
  for (const run of Object.values(s.impactRuns)) {
    if (run.lifecycle !== "ACTIVE") continue;
    if (run.claimIds.some((id) => claimIds.has(id))) {
      run.lifecycle = "SUPERSEDED";
    }
  }
  return invalidated;
}

function invalidateApplicabilityForEvidence(
  store: CriResearchStore,
  evidenceIds: string[],
  reason: string,
): string[] {
  const invalidated: string[] = [];
  store.mutate((s) => {
    const now = new Date().toISOString();
    const claimIds = new Set<string>();
    for (const det of Object.values(s.applicability)) {
      if (det.lifecycle !== "ACTIVE") continue;
      const depends = det.dependentEvidenceIds.some((id) =>
        evidenceIds.includes(id),
      );
      if (!depends) continue;
      det.lifecycle = "INVALIDATED";
      det.invalidatedAt = now;
      det.invalidationReason = reason;
      invalidated.push(det.id);
      claimIds.add(det.claimId);
    }
    invalidateImpactOnSnapshot(s, claimIds, reason, now);
    for (const b of Object.values(s.bindings)) {
      // Invalidate bindings tied to invalidated determinations' parameter sets when reason is param change handled separately
      void b;
    }
  });
  return invalidated;
}

export function linkEvidence(
  store: CriResearchStore,
  input: {
    evidenceId: string;
    claimId: string;
    kind: EvidenceLinkKind;
    seed?: string;
  },
): EvidenceLink {
  const snap = store.get();
  if (!snap.evidence[input.evidenceId]) {
    throw new CriDomainError("NOT_FOUND", `evidence ${input.evidenceId}`);
  }
  if (!snap.claims[input.claimId]) {
    throw new CriDomainError("NOT_FOUND", `claim ${input.claimId}`);
  }
  let link!: EvidenceLink;
  store.mutate((s) => {
    const now = new Date().toISOString();
    link = {
      id: newSrmId("evidenceLink", {
        seed: input.seed ?? `${input.evidenceId}:${input.claimId}:${input.kind}`,
      }),
      fromEvidenceId: input.evidenceId,
      toClaimId: input.claimId,
      kind: input.kind,
      createdAt: now,
      active: true,
    };
    s.evidenceLinks[link.id] = link;
    store.appendHistory(s, {
      at: now,
      kind: "EVIDENCE_LINKED",
      summary: `${input.kind} ${input.evidenceId} → ${input.claimId}`,
      refs: { evidenceId: input.evidenceId, claimId: input.claimId },
    });
  });
  return link;
}

/**
 * Retraction: mark source/evidence, invalidate dependent applicability, keep history.
 */
export function retractSource(
  store: CriResearchStore,
  sourceId: string,
  summary: string,
): CorrectionEvent {
  const snap = store.get();
  const source = snap.sources[sourceId];
  if (!source) throw new CriDomainError("NOT_FOUND", `source ${sourceId}`);

  const evidenceIds = Object.values(snap.evidence)
    .filter((e) => e.sourceId === sourceId)
    .map((e) => e.id);

  let event!: CorrectionEvent;
  store.mutate((s) => {
    const now = new Date().toISOString();
    s.sources[sourceId].retracted = true;
    s.sources[sourceId].lifecycle = "INVALIDATED";
    for (const eid of evidenceIds) {
      s.evidence[eid].lifecycle = "INVALIDATED";
    }
    for (const claim of Object.values(s.claims)) {
      if (claim.sourceId !== sourceId || claim.lifecycle !== "ACTIVE") continue;
      claim.lifecycle = "RETRACTED_DEPENDENT";
      for (const dim of claim.dimensions) {
        if (
          dim.epistemicState !== "NOT_APPLICABLE" &&
          dim.epistemicState !== "OUT_OF_SCOPE"
        ) {
          dim.epistemicState = "RETRACTED";
        }
      }
      // Add retracting links from primary evidence
      for (const eid of evidenceIds) {
        const lid = newSrmId("evidenceLink", {
          seed: `retract:${eid}:${claim.id}`,
        });
        s.evidenceLinks[lid] = {
          id: lid,
          fromEvidenceId: eid,
          toClaimId: claim.id,
          kind: "RETRACTS",
          createdAt: now,
          active: true,
        };
      }
    }

    const invalidated: string[] = [];
    const impactClaims = new Set<string>();
    for (const det of Object.values(s.applicability)) {
      if (det.lifecycle !== "ACTIVE") continue;
      const claim = s.claims[det.claimId];
      if (claim?.sourceId === sourceId || det.dependentEvidenceIds.some((id) => evidenceIds.includes(id))) {
        det.lifecycle = "INVALIDATED";
        det.invalidatedAt = now;
        det.invalidationReason = `Retraction: ${summary}`;
        invalidated.push(det.id);
        impactClaims.add(det.claimId);
      }
    }
    for (const claim of Object.values(s.claims)) {
      if (claim.sourceId === sourceId) impactClaims.add(claim.id);
    }
    invalidateImpactOnSnapshot(
      s,
      impactClaims,
      `Retraction: ${summary}`,
      now,
    );

    event = {
      id: newSrmId("correction", { seed: `retract:${sourceId}:${now}` }),
      kind: "retract",
      sourceId,
      summary,
      createdAt: now,
      invalidatedApplicabilityIds: invalidated,
    };
    s.corrections[event.id] = event;
    store.appendHistory(s, {
      at: now,
      kind: "SOURCE_RETRACTED",
      summary,
      refs: { sourceId, correctionId: event.id },
    });
  });

  return event;
}

/**
 * Integrity failure invalidates dependent trusted conclusions.
 * Preserves historical applicability records (lifecycle + reason; no deletion).
 */
export function handleIntegrityFailure(
  store: CriResearchStore,
  sourceId: string,
  summary: string,
): CorrectionEvent {
  const snap = store.get();
  const source = snap.sources[sourceId];
  if (!source) throw new CriDomainError("NOT_FOUND", `source ${sourceId}`);

  const evidenceIds = Object.values(snap.evidence)
    .filter((e) => e.sourceId === sourceId)
    .map((e) => e.id);

  let event!: CorrectionEvent;
  store.mutate((s) => {
    const now = new Date().toISOString();
    s.sources[sourceId].integrityFailed = true;
    s.sources[sourceId].trustClass = "INTEGRITY_FAILED";
    for (const eid of evidenceIds) {
      s.evidence[eid].trustClass = "INTEGRITY_FAILED";
    }
    // Dependent claims remain queryable but are marked non-trusted for conclusions
    for (const claim of Object.values(s.claims)) {
      if (claim.sourceId !== sourceId || claim.lifecycle !== "ACTIVE") continue;
      for (const dim of claim.dimensions) {
        const lim = dim.limitations ?? [];
        if (!lim.some((l) => l.includes("INTEGRITY_FAILED"))) {
          dim.limitations = [
            ...lim,
            "INTEGRITY_FAILED: supporting source failed integrity — not usable for trusted ACTIVE conclusions until verified replacement + reassessment",
          ];
        }
      }
    }
    for (const atk of Object.values(s.attackAssessments)) {
      const claim = s.claims[atk.claimId];
      if (claim?.sourceId !== sourceId) continue;
      if (!atk.refusedPromotions.includes("INTEGRITY_FAILED_SOURCE")) {
        atk.refusedPromotions = [
          ...atk.refusedPromotions,
          "INTEGRITY_FAILED_SOURCE",
        ];
      }
    }
    const invalidated: string[] = [];
    const impactClaims = new Set<string>();
    for (const det of Object.values(s.applicability)) {
      if (det.lifecycle !== "ACTIVE") continue;
      const dependsOnEvidence = det.dependentEvidenceIds.some((id) =>
        evidenceIds.includes(id),
      );
      const dependsOnClaim = s.claims[det.claimId]?.sourceId === sourceId;
      if (!dependsOnEvidence && !dependsOnClaim) continue;
      det.lifecycle = "INVALIDATED";
      det.invalidatedAt = now;
      det.invalidationReason = summary;
      invalidated.push(det.id);
      impactClaims.add(det.claimId);
    }
    for (const claim of Object.values(s.claims)) {
      if (claim.sourceId === sourceId) impactClaims.add(claim.id);
    }
    invalidateImpactOnSnapshot(s, impactClaims, summary, now);
    event = {
      id: newSrmId("correction", { seed: `integrity:${sourceId}:${now}` }),
      kind: "integrity_failure",
      sourceId,
      summary,
      createdAt: now,
      invalidatedApplicabilityIds: invalidated,
    };
    s.corrections[event.id] = event;
    store.appendHistory(s, {
      at: now,
      kind: "INTEGRITY_FAILURE_HANDLED",
      summary,
      refs: { sourceId },
    });
  });

  return event;
}

/**
 * Broker-issued evidence id shape (matches `cvr/evidence-broker/store.ts`).
 * N-CRCR7-02: casual alphanumeric ids no longer satisfy IR-INT-01 markers.
 */
export const BROKER_EVIDENCE_ID_RE = /^evd-[0-9a-f]{32}$/i;

/**
 * Structured broker-custody evidence id note (L-CRCR3-02 + N-CRCR7-02 harden).
 * Exact line form — casual "broker" / "broker custody" substrings do not match.
 * Id must be broker-shaped (`evd-` + 32 hex), not an arbitrary string.
 */
export const BROKER_EVIDENCE_ID_NOTE_RE =
  /^brokerEvidenceId=evd-[0-9a-f]{32}$/i;

/** Required acknowledgment when attaching lab-only structured markers. */
export const LAB_BROKER_MARKER_ACK =
  "LAB_ONLY_NOT_CRYPTOGRAPHIC_CUSTODY" as const;

/**
 * Detect structured broker/custody provenance markers (shape only).
 *
 * L-CRCR3-02 harden: requires BOTH
 *   - `retrievalMethod === "evidence-broker-custody"` (exact; not `/broker/i`)
 *   - a note matching {@link BROKER_EVIDENCE_ID_NOTE_RE}
 *
 * N-CRCR7-02: note id must be broker-shaped (`evd-[hex32]`). Soft substring
 * spoof and non-broker-shaped ids are refused.
 *
 * N-CRCR7-A1: shape alone is **not** sufficient for `INTEGRITY_VERIFIED`
 * elevation — use live-broker-verified custody receipts
 * (`sourceHasLiveBrokerVerifiedCustody` / `elevateSourceTrustWithLiveBrokerVerify`).
 * Lab marker attach without live verify remains explicitly non-A1.
 */
export function sourceHasBrokerCustody(source: {
  provenance?: { retrievalMethod?: string; notes?: string[] };
}): boolean {
  const method = source.provenance?.retrievalMethod ?? "";
  if (method !== "evidence-broker-custody") return false;
  const notes = source.provenance?.notes ?? [];
  return notes.some((n) => BROKER_EVIDENCE_ID_NOTE_RE.test(n.trim()));
}

/**
 * Attach structured broker-custody provenance markers (lab convenience only).
 * Does not prove cryptographic custody; mutates in-process store only.
 * N-CRCR7-02: requires broker-shaped evidenceId + explicit lab acknowledgment.
 */
export function attachBrokerCustodyProvenanceMarkers(
  store: CriResearchStore,
  input: {
    sourceId: string;
    evidenceId: string;
    acknowledgment: typeof LAB_BROKER_MARKER_ACK;
  },
): void {
  if (input.acknowledgment !== LAB_BROKER_MARKER_ACK) {
    throw new CriDomainError(
      "INGEST_REJECTED",
      "attachBrokerCustodyProvenanceMarkers requires LAB_ONLY_NOT_CRYPTOGRAPHIC_CUSTODY acknowledgment (N-CRCR7-02)",
    );
  }
  const source = store.get().sources[input.sourceId];
  if (!source) throw new CriDomainError("NOT_FOUND", `source ${input.sourceId}`);
  if (!BROKER_EVIDENCE_ID_RE.test(input.evidenceId)) {
    throw new CriDomainError(
      "INGEST_REJECTED",
      "brokerEvidenceId must be broker-shaped evd-[0-9a-f]{32} (N-CRCR7-02)",
      { evidenceId: input.evidenceId },
    );
  }
  const note = `brokerEvidenceId=${input.evidenceId.toLowerCase()}`;
  store.mutate((s) => {
    const cur = s.sources[input.sourceId];
    const notes = [...(cur.provenance.notes ?? [])].filter(
      (n) => !/^brokerEvidenceId=/i.test(n),
    );
    notes.push(note);
    cur.provenance = {
      ...cur.provenance,
      retrievalMethod: "evidence-broker-custody",
      notes,
    };
  });
}

/**
 * Explicit trust elevation — never automatic from ingest or venue prestige.
 * Refused while integrityFailed. Does not revive INVALIDATED historical conclusions.
 *
 * CRI-00 IR-INT-01 + N-CRCR7-A1: `INTEGRITY_VERIFIED` requires a **live
 * broker-verified custody receipt** (MAC under `CVR_BROKER_TOKEN`) or explicit
 * lab override `CRI_IR_INT_01_LAB_OVERRIDE=1`. Structured markers alone (lab
 * attach / in-process mutation) are **not** sufficient. `NODE_ENV=test` is
 * **not** an automatic override (L-CRCR3-04 suite hygiene).
 * `REVIEW_ATTESTED` remains separately constrained by IR-INT-03 / authn paths.
 *
 * Prefer `elevateSourceTrustWithLiveBrokerVerify` (a1-custody-live-broker) for the A1 path.
 */
export function elevateSourceTrust(
  store: CriResearchStore,
  input: {
    sourceId: string;
    trustClass: "INTEGRITY_VERIFIED" | "REVIEW_ATTESTED";
    rationale: string;
    acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST";
  },
): void {
  const source = store.get().sources[input.sourceId];
  if (!source) throw new CriDomainError("NOT_FOUND", `source ${input.sourceId}`);
  if (source.integrityFailed || source.trustClass === "INTEGRITY_FAILED") {
    throw new CriDomainError(
      "INTEGRITY_FAILED",
      "cannot elevate trust while integrityFailed — register verified replacement evidence first",
    );
  }
  if (source.retracted) {
    throw new CriDomainError(
      "LIFECYCLE_VIOLATION",
      "cannot elevate trust on retracted source",
    );
  }
  if (input.trustClass === "INTEGRITY_VERIFIED") {
    const labOverride = process.env.CRI_IR_INT_01_LAB_OVERRIDE === "1";
    const token = process.env.CVR_BROKER_TOKEN;
    const liveOk = sourceHasLiveBrokerVerifiedCustody(source, token);
    if (!liveOk && !labOverride) {
      throw new CriDomainError(
        "PROMOTION_REFUSED",
        "INTEGRITY_VERIFIED refused without live broker-verified custody receipt (N-CRCR7-A1); use elevateSourceTrustWithLiveBrokerVerify or set CRI_IR_INT_01_LAB_OVERRIDE=1 for explicit non-A1 lab elevation only",
        {
          sourceId: input.sourceId,
          hasStructuredMarkers: sourceHasBrokerCustody(source),
          hasLiveReceipt: liveOk,
        },
      );
    }
  }
  store.mutate((s) => {
    const now = new Date().toISOString();
    s.sources[input.sourceId].trustClass = input.trustClass;
    for (const ev of Object.values(s.evidence)) {
      if (ev.sourceId !== input.sourceId || ev.lifecycle !== "ACTIVE") continue;
      if (ev.trustClass === "INTEGRITY_FAILED") continue;
      ev.trustClass = input.trustClass;
    }
    store.appendHistory(s, {
      at: now,
      kind: "TRUST_ELEVATED",
      summary: `${input.trustClass}: ${input.rationale}`,
      refs: { sourceId: input.sourceId },
    });
  });
}

/**
 * After integrity failure, accept restored/replaced artifact bytes with a new
 * digest identity path: clears integrityFailed → QUARANTINED only.
 * Does NOT revive INVALIDATED applicability; reassessment required.
 */
export function acceptVerifiedReplacementArtifact(
  store: CriResearchStore,
  input: {
    sourceId: string;
    /** Absolute or repo-relative path handled by caller via ingest rewrite */
    newContentDigest: string;
    summary: string;
  },
): void {
  const source = store.get().sources[input.sourceId];
  if (!source) throw new CriDomainError("NOT_FOUND", `source ${input.sourceId}`);
  store.mutate((s) => {
    const now = new Date().toISOString();
    const cur = s.sources[input.sourceId];
    cur.integrityFailed = false;
    cur.trustClass = "QUARANTINED";
    cur.contentDigest = input.newContentDigest;
    for (const ev of Object.values(s.evidence)) {
      if (ev.sourceId !== input.sourceId) continue;
      if (ev.trustClass === "INTEGRITY_FAILED") ev.trustClass = "QUARANTINED";
    }
    // Historical INVALIDATED applicability stays INVALIDATED
    store.appendHistory(s, {
      at: now,
      kind: "REPLACEMENT_EVIDENCE_ACCEPTED",
      summary: input.summary,
      refs: {
        sourceId: input.sourceId,
        contentDigest: input.newContentDigest,
      },
    });
  });
}

/**
 * Parameter change: supersede old ParameterSet, invalidate stale applicability & bindings.
 */
export function supersedeParameterSet(
  store: CriResearchStore,
  oldParameterSetId: string,
  newParameterSetId: string,
  summary: string,
): CorrectionEvent {
  const snap = store.get();
  if (!snap.parameterSets[oldParameterSetId]) {
    throw new CriDomainError("NOT_FOUND", `parameter set ${oldParameterSetId}`);
  }
  if (!snap.parameterSets[newParameterSetId]) {
    throw new CriDomainError("NOT_FOUND", `parameter set ${newParameterSetId}`);
  }

  let event!: CorrectionEvent;
  store.mutate((s) => {
    const now = new Date().toISOString();
    s.parameterSets[oldParameterSetId].lifecycle = "SUPERSEDED";
    s.parameterSets[oldParameterSetId].supersededById = newParameterSetId;

    const invalidated: string[] = [];
    const impactClaims = new Set<string>();
    for (const det of Object.values(s.applicability)) {
      if (det.lifecycle !== "ACTIVE") continue;
      if (det.parameterSetId === oldParameterSetId) {
        det.lifecycle = "INVALIDATED";
        det.invalidatedAt = now;
        det.invalidationReason = summary;
        invalidated.push(det.id);
        impactClaims.add(det.claimId);
      }
    }
    for (const b of Object.values(s.bindings)) {
      if (b.lifecycle !== "ACTIVE") continue;
      if (b.parameterSetId === oldParameterSetId) {
        b.lifecycle = "INVALIDATED";
      }
    }
    // Also invalidate impact records referencing the old parameter set
    if (!s.impactRecords) s.impactRecords = {};
    for (const rec of Object.values(s.impactRecords)) {
      if (rec.lifecycle !== "ACTIVE") continue;
      if (rec.explanation.parameterSetId === oldParameterSetId) {
        impactClaims.add(rec.claimId);
      }
    }
    invalidateImpactOnSnapshot(s, impactClaims, summary, now);

    event = {
      id: newSrmId("correction", {
        seed: `param:${oldParameterSetId}:${newParameterSetId}`,
      }),
      kind: "parameter_change",
      parameterSetId: oldParameterSetId,
      summary,
      createdAt: now,
      invalidatedApplicabilityIds: invalidated,
    };
    s.corrections[event.id] = event;
    store.appendHistory(s, {
      at: now,
      kind: "PARAMETER_SET_SUPERSEDED",
      summary,
      refs: {
        oldParameterSetId,
        newParameterSetId,
      },
    });
  });

  return event;
}

export function addContradictionEvidence(
  store: CriResearchStore,
  input: {
    sourceId: string;
    claimId: string;
    summary: string;
    seed?: string;
  },
): { evidenceId: string; linkId: string } {
  const snap = store.get();
  if (!snap.sources[input.sourceId]) {
    throw new CriDomainError("NOT_FOUND", `source ${input.sourceId}`);
  }
  if (!snap.claims[input.claimId]) {
    throw new CriDomainError("NOT_FOUND", `claim ${input.claimId}`);
  }
  let evidenceId = "";
  let linkId = "";
  store.mutate((s) => {
    const now = new Date().toISOString();
    evidenceId = newSrmId("evidence", {
      seed: input.seed ?? `contra:${input.claimId}:${input.sourceId}`,
    });
    s.evidence[evidenceId] = {
      id: evidenceId,
      version: 1,
      sourceId: input.sourceId,
      evidenceClass: "EV_CONTRADICTION",
      trustClass: "QUARANTINED",
      summary: input.summary,
      claimId: input.claimId,
      lifecycle: "ACTIVE",
      createdAt: now,
    };
    linkId = newSrmId("evidenceLink", {
      seed: `contra-link:${evidenceId}:${input.claimId}`,
    });
    s.evidenceLinks[linkId] = {
      id: linkId,
      fromEvidenceId: evidenceId,
      toClaimId: input.claimId,
      kind: "CONTRADICTS",
      createdAt: now,
      active: true,
    };
    // Mark disputed dimensions — keep contradictory evidence visible
    const claim = s.claims[input.claimId];
    let marked = false;
    for (const dim of claim.dimensions) {
      if (dim.epistemicState === "RETRACTED" || dim.epistemicState === "OUT_OF_SCOPE") {
        continue;
      }
      if (dim.epistemicState === "NOT_APPLICABLE" && dim.code === "DIM_PRACTICAL") {
        continue;
      }
      dim.epistemicState = "DISPUTED";
      marked = true;
    }
    if (!marked) {
      claim.dimensions.push({
        id: newSrmId("dimension", { seed: `dispute:${input.claimId}` }),
        code: "DIM_MATHEMATICAL_RESULT",
        epistemicState: "DISPUTED",
        assertionKind: "SOURCE_ASSERTION",
        value: "contradiction recorded against claim",
        limitations: ["Conflicting independent evidence linked"],
        evidenceIds: [evidenceId],
      });
    }
    store.appendHistory(s, {
      at: now,
      kind: "CONTRADICTION_RECORDED",
      summary: input.summary,
      refs: { claimId: input.claimId, evidenceId },
    });
  });
  return { evidenceId, linkId };
}

/** Re-export for tests that want direct invalidation by evidence ids. */
export { invalidateApplicabilityForEvidence };
