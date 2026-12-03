/**
 * Phase 2 High + Medium residual — point-of-use artifact integrity gate.
 *
 * M1: integrity-aware inspection (read-only authority view).
 * M3: Option A — verify the exact bytes consumed (single read → digest → same Buffer).
 *
 * Residual: privileged same-UID concurrent writer during a single read is not eliminated.
 
 *
 * SoT after CRI-TRANSFORM-01-B74 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/research/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 scope.
*/
import { createHash } from "node:crypto";
import { existsSync, lstatSync, readFileSync } from "node:fs";
import { CvrDomainError } from "../errors";
import type { CvrCaseService } from "../service";
import type { CvrCaseStore } from "../store";
import type {
  CvrCaseAggregate,
  CvrId,
  ResearchAssessment,
} from "../types";

export type ArtifactIntegrityStatus =
  | "INTACT"
  | "MISSING"
  | "MODIFIED"
  | "TRUNCATED"
  | "SUBSTITUTED"
  | "UNAVAILABLE"
  | "SYMLINK_REFUSED"
  | "PATH_UNSAFE";

export interface ArtifactIntegrityResult {
  ok: boolean;
  status: ArtifactIntegrityStatus;
  detail: string;
  expectedDigest?: string;
  observedDigest?: string;
  disclosureId: CvrId;
  /** Exact bytes whose digest was computed (Option A). Present when a file was read. */
  bytes?: Buffer;
}

export type EvidenceAuthorityKind =
  | "METADATA_ONLY"
  | "INTEGRITY_CHECKED"
  | "NON_AUTHORITATIVE";

export interface DisclosureAuthorityView {
  disclosureId: CvrId;
  integrity: ArtifactIntegrityResult;
  /** Never true unless integrity.status === INTACT. */
  evidenceTrusted: boolean;
}

export interface AssessmentAuthorityView {
  assessmentId: CvrId;
  claimId: CvrId;
  persistedStale: boolean;
  authoritative: boolean;
  reason: string;
  expertReviewCurrency?: ExpertReviewCurrency;
}

export type ExpertReviewCurrency =
  | "NOT_COMPLETED"
  | "COMPLETED_CURRENT"
  | "STALE"
  | "INVALID"
  | "UNKNOWN";

export interface CaseEvidenceInspection {
  caseId: CvrId;
  /**
   * Raw aggregate as loaded from the store (metadata).
   * NOT an integrity-verified evidence authorization.
   */
  metadata: CvrCaseAggregate;
  /**
   * Explicit contract marker: `getCase` / metadata alone is never integrity-verified.
   */
  retrievalContract: "METADATA_ONLY_NOT_INTEGRITY_VERIFIED";
  disclosures: DisclosureAuthorityView[];
  assessments: AssessmentAuthorityView[];
  anyEvidenceFailure: boolean;
}

function sha256Buffer(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}

/**
 * Authoritative integrity check against disclosure.contentDigest.
 * Recomputes digest from a single read of the path — never trusts a stored "verified" flag.
 * When a file is read successfully, `bytes` is the exact Buffer that was hashed (M3 Option A).
 */
export function evaluateDisclosureArtifactIntegrity(
  store: CvrCaseStore,
  caseId: CvrId,
  disclosureId: CvrId,
): ArtifactIntegrityResult {
  const agg = store.load(caseId);
  const d = agg.disclosures[disclosureId];
  if (!d || d.caseId !== caseId) {
    return {
      ok: false,
      status: "MISSING",
      detail: "disclosure not found in case",
      disclosureId,
    };
  }
  if (d.retrievalStatus === "unavailable" || !d.contentLocation) {
    return {
      ok: false,
      status: "UNAVAILABLE",
      detail: "no stored artifact for disclosure",
      expectedDigest: d.contentDigest || undefined,
      disclosureId,
    };
  }
  if (!existsSync(d.contentLocation)) {
    return {
      ok: false,
      status: "MISSING",
      detail: `artifact missing at ${d.contentLocation}`,
      expectedDigest: d.contentDigest || undefined,
      disclosureId,
    };
  }
  try {
    const st = lstatSync(d.contentLocation);
    if (st.isSymbolicLink()) {
      return {
        ok: false,
        status: "SYMLINK_REFUSED",
        detail: "artifact path is a symlink",
        expectedDigest: d.contentDigest || undefined,
        disclosureId,
      };
    }
    if (!st.isFile()) {
      return {
        ok: false,
        status: "PATH_UNSAFE",
        detail: "artifact is not a regular file",
        expectedDigest: d.contentDigest || undefined,
        disclosureId,
      };
    }
    // Single read — digest and consumption must use these exact bytes (M3 Option A).
    const raw = readFileSync(d.contentLocation);
    if (raw.length === 0 && d.contentDigest) {
      return {
        ok: false,
        status: "TRUNCATED",
        detail: "artifact truncated/empty",
        expectedDigest: d.contentDigest,
        observedDigest: sha256Buffer(raw),
        disclosureId,
        bytes: raw,
      };
    }
    const observed = sha256Buffer(raw);
    if (!d.contentDigest) {
      return {
        ok: false,
        status: "MISSING",
        detail: "disclosure has empty contentDigest",
        observedDigest: observed,
        disclosureId,
        bytes: raw,
      };
    }
    if (observed !== d.contentDigest) {
      return {
        ok: false,
        status: "SUBSTITUTED",
        detail: "artifact digest mismatch (substituted or modified)",
        expectedDigest: d.contentDigest,
        observedDigest: observed,
        disclosureId,
        bytes: raw,
      };
    }
    return {
      ok: true,
      status: "INTACT",
      detail: "artifact digest matches",
      expectedDigest: d.contentDigest,
      observedDigest: observed,
      disclosureId,
      bytes: raw,
    };
  } catch (err) {
    return {
      ok: false,
      status: "PATH_UNSAFE",
      detail: (err as Error).message,
      expectedDigest: d.contentDigest || undefined,
      disclosureId,
    };
  }
}

/**
 * M3 Option A helper: integrity-check and return the verified byte sequence for consumption.
 * Callers MUST parse/use `bytes` and MUST NOT re-open the path for the same operation.
 */
export function readVerifiedArtifactBytes(
  store: CvrCaseStore,
  caseId: CvrId,
  disclosureId: CvrId,
): ArtifactIntegrityResult & { bytes: Buffer } {
  const result = evaluateDisclosureArtifactIntegrity(store, caseId, disclosureId);
  if (!result.ok || !result.bytes) {
    throw new CvrDomainError(
      "EVIDENCE_INTEGRITY",
      `cannot obtain verified bytes: ${result.status} — ${result.detail}`,
      {
        disclosureId,
        status: result.status,
        expectedDigest: result.expectedDigest ?? null,
        observedDigest: result.observedDigest ?? null,
      },
    );
  }
  return { ...result, bytes: result.bytes };
}

/**
 * Mark all claims/assessments/scopes for a disclosure as stale due to integrity failure.
 * Explicit mutation API — not invoked by metadata-only getCase.
 */
export function invalidateDependentsForIntegrityFailure(
  service: CvrCaseService,
  caseId: CvrId,
  disclosureId: CvrId,
  reason: string,
): void {
  const agg = service.getCase(caseId);
  const claimIds = Object.values(agg.claims)
    .filter((c) => c.disclosureId === disclosureId)
    .map((c) => c.claimId);
  for (const claimId of claimIds) {
    for (const a of Object.values(agg.researchAssessments).filter(
      (x) => x.claimId === claimId && !x.stale,
    )) {
      service.markResearchAssessmentStale(caseId, a.assessmentId, reason);
    }
    for (const s of Object.values(agg.scopes).filter(
      (x) => x.claimId === claimId && !x.stale,
    )) {
      service.markScopeStale(caseId, s.scopeId, reason);
    }
  }
}

/**
 * Fail-closed gate: throw unless artifact is INTACT.
 * On integrity failure, invalidates dependent current conclusions.
 * Returns the integrity result including verified `bytes` for Option A consumption.
 */
export function assertArtifactIntactForConsumption(
  service: CvrCaseService,
  store: CvrCaseStore,
  caseId: CvrId,
  disclosureId: CvrId,
  operation: string,
): ArtifactIntegrityResult & { bytes?: Buffer } {
  const result = evaluateDisclosureArtifactIntegrity(store, caseId, disclosureId);
  if (result.ok) return result;

  invalidateDependentsForIntegrityFailure(
    service,
    caseId,
    disclosureId,
    `artifact integrity ${result.status} during ${operation}: ${result.detail}`,
  );

  throw new CvrDomainError(
    "EVIDENCE_INTEGRITY",
    `refusing ${operation}: artifact ${result.status} — ${result.detail}`,
    {
      disclosureId,
      status: result.status,
      expectedDigest: result.expectedDigest ?? null,
      observedDigest: result.observedDigest ?? null,
      operation,
    },
  );
}

export function assertClaimArtifactIntact(
  service: CvrCaseService,
  store: CvrCaseStore,
  caseId: CvrId,
  claimId: CvrId,
  operation: string,
): ArtifactIntegrityResult {
  const claim = service.getCase(caseId).claims[claimId];
  if (!claim || claim.caseId !== caseId) {
    throw new CvrDomainError(
      "MISSING_RELATIONSHIP",
      `claim not in case: ${claimId}`,
    );
  }
  return assertArtifactIntactForConsumption(
    service,
    store,
    caseId,
    claim.disclosureId,
    operation,
  );
}

export interface ExpertReviewRecordParsed {
  decision: string;
  rationale: string;
  actorId: string;
  actorSource: string;
  claimVersion?: number;
  artifactDigest?: string;
  completedAt?: string;
  authentication?: string;
  identityAssurance?: string;
  authenticationMechanism?: string;
  cryptographicallyAuthenticatedReviewer?: boolean;
  subjectDigest?: string;
  signedAttestation?: {
    schemaVersion?: number;
    attestationId?: string;
    caseId?: string;
    reviewId?: string;
    subject?: {
      subjectDigest?: string;
      claimVersion?: number;
      assessmentVersion?: number;
      artifactDigests?: string[];
    };
    signature?: {
      algorithm?: string;
      keyId?: string;
      value?: string;
    };
  };
}

export function parseExpertReviewRecord(
  assessment: ResearchAssessment,
): ExpertReviewRecordParsed | null {
  const note = assessment.notes.find((n) => n.startsWith("expertReviewRecord:"));
  if (!note) return null;
  try {
    const raw = JSON.parse(note.slice("expertReviewRecord:".length)) as ExpertReviewRecordParsed;
    if (!raw || typeof raw !== "object") return null;
    return raw;
  } catch {
    return null;
  }
}

/**
 * M2 — review currency from subject binding + live integrity, not raw COMPLETED field.
 */
export function evaluateExpertReviewCurrency(
  store: CvrCaseStore,
  caseId: CvrId,
  assessment: ResearchAssessment,
  agg: CvrCaseAggregate,
): { currency: ExpertReviewCurrency; current: boolean; reason: string } {
  if (assessment.stale) {
    return { currency: "STALE", current: false, reason: "assessment stale" };
  }
  if (assessment.expertReviewState !== "COMPLETED") {
    return {
      currency: "NOT_COMPLETED",
      current: false,
      reason: `state=${assessment.expertReviewState}`,
    };
  }
  const record = parseExpertReviewRecord(assessment);
  if (!record) {
    return {
      currency: "INVALID",
      current: false,
      reason: "COMPLETED without authoritative review record",
    };
  }
  if (!record.decision?.trim() || !record.rationale?.trim()) {
    return {
      currency: "INVALID",
      current: false,
      reason: "review record missing decision/rationale",
    };
  }
  // Authenticated path: require signed attestation structure (signature verified
  // separately by ReviewAttestationService — currency checks binding + structure).
  const authenticatedPath =
    record.actorSource === "oidc-webauthn-attestation" &&
    record.identityAssurance === "AUTHENTICATED_HUMAN" &&
    record.authenticationMechanism === "OIDC+WebAuthn" &&
    record.cryptographicallyAuthenticatedReviewer === true &&
    typeof record.subjectDigest === "string" &&
    record.signedAttestation != null &&
    typeof record.signedAttestation === "object" &&
    typeof record.signedAttestation.signature?.value === "string" &&
    record.signedAttestation.signature.algorithm === "Ed25519" &&
    record.signedAttestation.subject?.subjectDigest === record.subjectDigest;

  // Legacy claimed path
  const claimedPath =
    record.actorSource === "local-unauthenticated-attestation" &&
    (record.identityAssurance == null ||
      record.identityAssurance === "CLAIMED_UNAUTHENTICATED");

  // Forged AUTHENTICATED without attestation structure → INVALID
  if (
    !authenticatedPath &&
    !claimedPath
  ) {
    return {
      currency: "INVALID",
      current: false,
      reason:
        "review record asserts authentication without valid signed attestation, or unsupported actorSource",
    };
  }
  if (
    record.identityAssurance === "AUTHENTICATED_SERVICE"
  ) {
    return {
      currency: "INVALID",
      current: false,
      reason: "AUTHENTICATED_SERVICE not supported for expert review",
    };
  }

  const claim = agg.claims[assessment.claimId];
  if (!claim || claim.caseId !== caseId) {
    return {
      currency: "INVALID",
      current: false,
      reason: "review subject claim missing or cross-case",
    };
  }
  if (
    record.claimVersion != null &&
    claim.claimVersion != null &&
    record.claimVersion !== claim.claimVersion
  ) {
    return {
      currency: "STALE",
      current: false,
      reason: `claimVersion mismatch record=${record.claimVersion} live=${claim.claimVersion}`,
    };
  }
  if (
    assessment.claimVersion != null &&
    claim.claimVersion != null &&
    assessment.claimVersion !== claim.claimVersion
  ) {
    return {
      currency: "STALE",
      current: false,
      reason: "assessment claimVersion no longer matches live claim",
    };
  }

  const disclosure = agg.disclosures[claim.disclosureId];
  if (!disclosure) {
    return {
      currency: "INVALID",
      current: false,
      reason: "disclosure missing",
    };
  }
  if (
    disclosure.correctionStatus === "retracted" ||
    disclosure.correctionStatus === "corrected" ||
    disclosure.correctionStatus === "superseded"
  ) {
    return {
      currency: "STALE",
      current: false,
      reason: `disclosure ${disclosure.correctionStatus}`,
    };
  }

  // Live artifact integrity + digest binding (closes R-IRRE-02 digest gap)
  if (disclosure.retrievalStatus !== "unavailable") {
    const integrity = evaluateDisclosureArtifactIntegrity(
      store,
      caseId,
      disclosure.disclosureId,
    );
    if (!integrity.ok) {
      return {
        currency: "STALE",
        current: false,
        reason: `artifact ${integrity.status}: ${integrity.detail}`,
      };
    }
    if (
      record.artifactDigest &&
      record.artifactDigest !== "none" &&
      integrity.observedDigest &&
      record.artifactDigest !== integrity.observedDigest
    ) {
      return {
        currency: "STALE",
        current: false,
        reason: "review artifactDigest does not match live artifact",
      };
    }
  }

  return { currency: "COMPLETED_CURRENT", current: true, reason: "ok" };
}

/**
 * M1 — Read-only integrity-aware case inspection.
 * Does not mutate the store. Never represents substituted evidence as trusted.
 * `metadata` is the raw getCase aggregate and is explicitly not integrity-verified.
 */
export function inspectCaseEvidenceAuthority(
  service: CvrCaseService,
  store: CvrCaseStore,
  caseId: CvrId,
): CaseEvidenceInspection {
  const metadata = service.getCase(caseId);
  const disclosures: DisclosureAuthorityView[] = Object.values(
    metadata.disclosures,
  ).map((d) => {
    const integrity =
      d.retrievalStatus === "unavailable"
        ? ({
            ok: false,
            status: "UNAVAILABLE" as const,
            detail: "unavailable retrieval",
            disclosureId: d.disclosureId,
            expectedDigest: d.contentDigest || undefined,
          } satisfies ArtifactIntegrityResult)
        : evaluateDisclosureArtifactIntegrity(store, caseId, d.disclosureId);
    // Strip bytes from inspection view (avoid large JSON / accidental reuse as auth)
    const { bytes: _b, ...integrityView } = integrity;
    void _b;
    return {
      disclosureId: d.disclosureId,
      integrity: integrityView,
      evidenceTrusted: integrity.ok && integrity.status === "INTACT",
    };
  });

  const failByDisclosure = new Map(
    disclosures.map((d) => [d.disclosureId, !d.evidenceTrusted] as const),
  );

  const assessments: AssessmentAuthorityView[] = Object.values(
    metadata.researchAssessments,
  ).map((a) => {
    const claim = metadata.claims[a.claimId];
    const discFail = claim
      ? failByDisclosure.get(claim.disclosureId) === true
      : true;
    const review = evaluateExpertReviewCurrency(store, caseId, a, metadata);
    let authoritative = !a.stale && !discFail;
    let reason = authoritative ? "persisted current; evidence intact" : "";
    if (a.stale) {
      authoritative = false;
      reason = "persisted stale";
    } else if (discFail) {
      authoritative = false;
      reason = "source artifact integrity failure — non-authoritative";
    }
    if (a.expertReviewState === "COMPLETED" && !review.current) {
      // completed-but-not-current cannot authorize
      if (authoritative) {
        reason = `${reason}; expert review ${review.currency}`;
      }
    }
    return {
      assessmentId: a.assessmentId,
      claimId: a.claimId,
      persistedStale: a.stale === true,
      authoritative,
      reason: reason || review.reason,
      expertReviewCurrency: review.currency,
    };
  });

  return {
    caseId,
    metadata,
    retrievalContract: "METADATA_ONLY_NOT_INTEGRITY_VERIFIED",
    disclosures,
    assessments,
    anyEvidenceFailure: disclosures.some((d) => !d.evidenceTrusted),
  };
}

/**
 * Explicit mutation: revalidate all disclosures and persist stale flags where integrity fails.
 * Separate from metadata-only getCase / inspectCaseEvidenceAuthority.
 */
export function revalidateAndPersistEvidenceStaleness(
  service: CvrCaseService,
  store: CvrCaseStore,
  caseId: CvrId,
): CaseEvidenceInspection {
  const inspection = inspectCaseEvidenceAuthority(service, store, caseId);
  for (const d of inspection.disclosures) {
    if (!d.evidenceTrusted && d.integrity.status !== "UNAVAILABLE") {
      invalidateDependentsForIntegrityFailure(
        service,
        caseId,
        d.disclosureId,
        `revalidate: artifact ${d.integrity.status}`,
      );
    }
  }
  return inspectCaseEvidenceAuthority(service, store, caseId);
}
