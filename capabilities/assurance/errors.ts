/**
 * CRI-Assurance CVR domain errors — SoT after
 * CRI-TRANSFORM-01-B55 leaf extract (TX-P6-ASR first reversible leaf).
 *
 * Extracted from `cvr/errors.ts` (compatibility re-export retained at old
 * path). Error taxonomy only — does not weaken evidence isolation / identity /
 * auth, and does not rewrite assurance verdicts. Holds unchanged.
 */

export type CvrErrorCode =
  | "INVALID_TRANSITION"
  | "CASE_NOT_FOUND"
  | "ENTITY_NOT_FOUND"
  | "CROSS_CASE_ISOLATION"
  | "MISSING_RELATIONSHIP"
  | "DUPLICATE_CASE"
  | "DUPLICATE_DISCLOSURE"
  | "DUPLICATE_ENTITY"
  | "CORRUPT_STORE"
  | "CONCURRENT_UPDATE"
  | "IMMUTABLE_IDENTITY"
  | "INVALID_ARGUMENT"
  | "INGEST_REJECTED"
  | "EVIDENCE_INTEGRITY"
  | "STALE_ASSESSMENT";

export class CvrDomainError extends Error {
  readonly code: CvrErrorCode;
  readonly details?: Record<string, unknown>;

  constructor(code: CvrErrorCode, message: string, details?: Record<string, unknown>) {
    super(message);
    this.name = "CvrDomainError";
    this.code = code;
    this.details = details;
  }
}
