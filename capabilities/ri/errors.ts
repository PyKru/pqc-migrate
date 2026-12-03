/**
 * CRI-RI domain errors — SoT after CRI-TRANSFORM-01-B18 leaf extract.
 *
 * Extracted from `cri/errors.ts` (compatibility re-export retained at old path).
 * Does not expand CRI-01/02 assurance claims.
 */

export type CriErrorCode =
  | "INVALID_ARGUMENT"
  | "NOT_FOUND"
  | "INGEST_REJECTED"
  | "INTEGRITY_FAILED"
  | "LIFECYCLE_VIOLATION"
  | "PROMOTION_REFUSED"
  | "CORRUPT_STORE"
  | "AUTHORIZATION_DENIED";

export class CriDomainError extends Error {
  readonly code: CriErrorCode;
  readonly details?: Record<string, unknown>;

  constructor(
    code: CriErrorCode,
    message: string,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "CriDomainError";
    this.code = code;
    this.details = details;
  }
}
