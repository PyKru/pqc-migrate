/**
 * Phase 2 High remediation F1 — point-of-use artifact integrity gate.
 * Downstream extract/assess/scope must not consume substituted/modified artifacts.
 */
import { createHash } from "node:crypto";
import { existsSync, lstatSync, readFileSync } from "node:fs";
import { CvrDomainError } from "../errors";
import type { CvrCaseService } from "../service";
import type { CvrCaseStore } from "../store";
import type { CvrId } from "../types";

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
}

function sha256Buffer(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}

/**
 * Authoritative integrity check against disclosure.contentDigest.
 * Recomputes digest from bytes on disk — never trusts a stored "verified" flag.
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
    const raw = readFileSync(d.contentLocation);
    if (raw.length === 0 && d.contentDigest) {
      return {
        ok: false,
        status: "TRUNCATED",
        detail: "artifact truncated/empty",
        expectedDigest: d.contentDigest,
        observedDigest: sha256Buffer(raw),
        disclosureId,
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
      };
    }
    if (observed !== d.contentDigest) {
      // Same path, different bytes — substitution or modification
      return {
        ok: false,
        status: "SUBSTITUTED",
        detail: "artifact digest mismatch (substituted or modified)",
        expectedDigest: d.contentDigest,
        observedDigest: observed,
        disclosureId,
      };
    }
    return {
      ok: true,
      status: "INTACT",
      detail: "artifact digest matches",
      expectedDigest: d.contentDigest,
      observedDigest: observed,
      disclosureId,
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
 * Mark all claims/assessments/scopes for a disclosure as stale due to integrity failure.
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
 * Fail-closed gate: throw unless artifact is INTACT (or explicitly unavailable ingest path).
 * On integrity failure, invalidates dependent current conclusions.
 */
export function assertArtifactIntactForConsumption(
  service: CvrCaseService,
  store: CvrCaseStore,
  caseId: CvrId,
  disclosureId: CvrId,
  operation: string,
): ArtifactIntegrityResult {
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

/**
 * Resolve disclosure for a claim and enforce integrity before consumption.
 */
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
