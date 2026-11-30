/**
 * Assessment → asset → finding → recommendation → operation binding (E2E-EXP-03).
 * Operation-local authenticity (HMAC/digests) is necessary but not sufficient —
 * verification must also prove the intended exposure subject was migrated.
 */

import { createHash } from "node:crypto";

export class AssuranceSubjectBindingError extends Error {
  readonly code = "ASSURANCE_SUBJECT_BINDING" as const;
  constructor(message: string) {
    super(message);
    this.name = "AssuranceSubjectBindingError";
  }
}

/**
 * Immutable subject references authorizing a migration operation.
 * `findingId` may be null when the operation is explicitly not finding-driven
 * (must be represented — never silently omitted as undefined after normalize).
 */
export interface AssuranceSubjectBinding {
  assessmentId: string;
  assetId: string;
  findingId: string | null;
  recommendationId?: string;
  /** Optional digest of the assessed inventory asset / subject snapshot. */
  assetSubjectSha256?: string;
  boundAt: string;
  /** Lab/synthetic fixtures must set this so demos are not mistaken for org assessments. */
  synthetic?: boolean;
}

export function labSubjectBinding(
  tag = "assurance-lab",
): AssuranceSubjectBinding {
  return {
    assessmentId: `synth-assessment-${tag}`,
    assetId: `synth-asset-${tag}`,
    findingId: `synth-finding-${tag}`,
    recommendationId: `synth-rec-${tag}`,
    boundAt: "2026-01-01T00:00:00.000Z",
    synthetic: true,
  };
}

export function normalizeSubjectBinding(
  input: AssuranceSubjectBinding | undefined | null,
): AssuranceSubjectBinding {
  if (!input) {
    throw new AssuranceSubjectBindingError(
      "subjectBinding is required: assessmentId, assetId, and findingId (or explicit null) must authorize the operation.",
    );
  }
  if (!input.assessmentId || typeof input.assessmentId !== "string") {
    throw new AssuranceSubjectBindingError("subjectBinding.assessmentId is required.");
  }
  if (!input.assetId || typeof input.assetId !== "string") {
    throw new AssuranceSubjectBindingError("subjectBinding.assetId is required.");
  }
  if (input.findingId === undefined) {
    throw new AssuranceSubjectBindingError(
      "subjectBinding.findingId must be a string or explicit null (absence must be represented).",
    );
  }
  if (input.findingId !== null && typeof input.findingId !== "string") {
    throw new AssuranceSubjectBindingError("subjectBinding.findingId must be string | null.");
  }
  if (!input.boundAt || typeof input.boundAt !== "string") {
    throw new AssuranceSubjectBindingError("subjectBinding.boundAt is required.");
  }
  return {
    assessmentId: input.assessmentId,
    assetId: input.assetId,
    findingId: input.findingId,
    recommendationId: input.recommendationId,
    assetSubjectSha256: input.assetSubjectSha256,
    boundAt: input.boundAt,
    synthetic: input.synthetic === true ? true : undefined,
  };
}

export function subjectBindingFingerprint(b: AssuranceSubjectBinding): string {
  return createHash("sha256")
    .update(
      JSON.stringify({
        assessmentId: b.assessmentId,
        assetId: b.assetId,
        findingId: b.findingId,
        recommendationId: b.recommendationId ?? null,
        assetSubjectSha256: b.assetSubjectSha256 ?? null,
      }),
    )
    .digest("hex");
}

export function assertSameSubjectBinding(
  expected: AssuranceSubjectBinding,
  actual: AssuranceSubjectBinding,
  label = "subjectBinding",
): void {
  const e = normalizeSubjectBinding(expected);
  const a = normalizeSubjectBinding(actual);
  if (subjectBindingFingerprint(e) !== subjectBindingFingerprint(a)) {
    throw new AssuranceSubjectBindingError(
      `${label} mismatch: operation subject references are immutable and must not change across resume/verify.`,
    );
  }
}

/**
 * Authorize a migration from an intelligence recommendation + assessment.
 * Rejects ID substitution / cross-linking.
 */
export function authorizeFromRecommendation(input: {
  assessment: { assessmentId: string; assetId: string; findingId: string };
  recommendation: {
    id: string;
    exposureAssessmentId: string;
    assetId: string;
    findingId: string;
  };
  assetSubjectSha256?: string;
  boundAt?: string;
  synthetic?: boolean;
}): AssuranceSubjectBinding {
  if (input.recommendation.exposureAssessmentId !== input.assessment.assessmentId) {
    throw new AssuranceSubjectBindingError(
      "recommendation.exposureAssessmentId does not match assessment.assessmentId",
    );
  }
  if (input.recommendation.assetId !== input.assessment.assetId) {
    throw new AssuranceSubjectBindingError(
      "recommendation.assetId does not match assessment.assetId",
    );
  }
  if (input.recommendation.findingId !== input.assessment.findingId) {
    throw new AssuranceSubjectBindingError(
      "recommendation.findingId does not match assessment.findingId",
    );
  }
  return normalizeSubjectBinding({
    assessmentId: input.assessment.assessmentId,
    assetId: input.assessment.assetId,
    findingId: input.assessment.findingId,
    recommendationId: input.recommendation.id,
    assetSubjectSha256: input.assetSubjectSha256,
    boundAt: input.boundAt ?? new Date().toISOString(),
    synthetic: input.synthetic,
  });
}

export function assertVerifySubjectBinding(input: {
  evidence: AssuranceSubjectBinding;
  expectedAssessmentId?: string;
  expectedAssetId?: string;
  expectedFindingId?: string | null;
  expectedRecommendationId?: string;
}): { ok: boolean; detail: string } {
  const b = input.evidence;
  if (input.expectedAssessmentId !== undefined && b.assessmentId !== input.expectedAssessmentId) {
    return {
      ok: false,
      detail: `assessmentId mismatch: evidence=${b.assessmentId} expected=${input.expectedAssessmentId}`,
    };
  }
  if (input.expectedAssetId !== undefined && b.assetId !== input.expectedAssetId) {
    return {
      ok: false,
      detail: `assetId mismatch: evidence=${b.assetId} expected=${input.expectedAssetId}`,
    };
  }
  if (
    input.expectedFindingId !== undefined &&
    b.findingId !== input.expectedFindingId
  ) {
    return {
      ok: false,
      detail: `findingId mismatch: evidence=${String(b.findingId)} expected=${String(input.expectedFindingId)}`,
    };
  }
  if (
    input.expectedRecommendationId !== undefined &&
    b.recommendationId !== input.expectedRecommendationId
  ) {
    return {
      ok: false,
      detail: `recommendationId mismatch: evidence=${b.recommendationId} expected=${input.expectedRecommendationId}`,
    };
  }
  return { ok: true, detail: "subject binding matches expected identifiers" };
}
