/**
 * CRI-CLOUD-KMS-HONESTY-01 — R10 cloud-kms mock≠live / LocalStack≠prod honesty.
 *
 * Account-less `cloud-kms-mock` and fixture-mock soak never invent LIVE-SERVICE-VERIFIED
 * or GATE `0.2.0-cloud` promotion. LocalStack ≠ customer AWS compliance. Cloud CMK/HSM
 * wrap ≠ whole-product FIPS 140-3 claim.
 *
 * `liveServiceVerified` stays false for all surfaces in this track until a separately
 * evidenced LIVE-SERVICE-VERIFIED path exists (mock/LocalStack never qualify).
 */

export const CRI_CLOUD_KMS_HONESTY_ID = "CRI-CLOUD-KMS-HONESTY-01" as const;

/** Shared honesty banner — mock / scaffolding is not live vendor custody. */
export const CLOUD_KMS_MOCK_NOT_LIVE_NOTE =
  "cloud-kms-mock is account-less scaffolding — live:false; not LIVE-SERVICE-VERIFIED; not GATE 0.2.0-cloud promotion" as const;

/** Shared honesty banner — LocalStack soak ≠ production AWS. */
export const CLOUD_KMS_LOCALSTACK_NOT_PROD_NOTE =
  "LocalStack KMS soak ≠ customer AWS compliance — adapter wiring only; not production AWS validation; not FIPS whole-product" as const;

/** Shared honesty banner — live adapter still not FIPS whole-product. */
export const CLOUD_KMS_NO_FIPS_WHOLE_PRODUCT_NOTE =
  "AWS/LocalStack KMS wrap of ML-KEM secrets is not a whole-product FIPS 140-3 claim" as const;

export type CloudKmsHonestySurface = {
  backend?: "mock" | "aws" | string;
  provider?: string;
  live?: boolean;
  mode?: "fixture-mock" | "live" | string;
  localStack?: boolean;
  promotionEligible?: boolean;
  gatePromoted?: boolean;
  wholeProductFips1403Claimed?: boolean;
  liveServiceVerified?: boolean;
  notes?: string[];
  honesty?: string;
};

/**
 * Honesty negation operators. `≠` / `!=` are non-word symbols — do not wrap them in `\b`.
 */
export function noteHasHonestyNegation(note: string): boolean {
  return /(?:≠|!=|\bnot\b|\bnever\b|\bdo not\b)/i.test(note);
}

/**
 * True when a single note invents mock-as-live / LocalStack-as-prod / FIPS whole-product.
 * Evaluated per note so shared honesty banners cannot mask invents.
 */
export function noteClaimsCloudKmsInvent(note: string): boolean {
  if (
    note === CLOUD_KMS_MOCK_NOT_LIVE_NOTE ||
    note === CLOUD_KMS_LOCALSTACK_NOT_PROD_NOTE ||
    note === CLOUD_KMS_NO_FIPS_WHOLE_PRODUCT_NOTE
  ) {
    return false;
  }

  const negated = noteHasHonestyNegation(note);

  // Bare LIVE-SERVICE-VERIFIED without same-note negation.
  if (/\bLIVE-SERVICE-VERIFIED\b/i.test(note) && !negated) {
    return true;
  }
  // Mock claimed as live vendor / production AWS.
  if (
    /\bcloud-kms-mock\b/i.test(note) &&
    /\b(?:is|as)\s+live\b/i.test(note) &&
    !negated
  ) {
    return true;
  }
  // LocalStack claimed as production/prod/customer AWS without negation.
  // L-NOTE-NEQ: ≠ / != count via noteHasHonestyNegation (no `\b` around symbols).
  if (
    /\bLocalStack\b/i.test(note) &&
    /\b(?:production|prod|customer)\s+AWS\b/i.test(note) &&
    !negated
  ) {
    return true;
  }
  // Positive whole-product FIPS invent (either word order) without negation.
  if (
    /\bFIPS(?:\s*140-3)?\b/i.test(note) &&
    /\bwhole[- ]product\b/i.test(note) &&
    !negated
  ) {
    return true;
  }
  // Positive GATE 0.2.0-cloud promotion invent without negation
  // (with or without fixture-mock co-token — L-NOTE-INVENT-SLIP).
  if (
    /\b(?:GATE\s*)?0\.2\.0-cloud\b/i.test(note) &&
    /\bpromot(?:e|es|ed|ion)\b/i.test(note) &&
    !negated
  ) {
    return true;
  }
  return false;
}

export function assertCloudKmsHonesty(surface: CloudKmsHonestySurface): void {
  if (surface.wholeProductFips1403Claimed === true) {
    throw new Error(
      "Cloud KMS honesty: wholeProductFips1403Claimed must be false",
    );
  }
  if (surface.gatePromoted === true) {
    throw new Error(
      "Cloud KMS honesty: gatePromoted invent — GATE 0.2.0-cloud requires live soak evidence",
    );
  }
  // L-LIVE-VERIFIED-AWS: never invent LIVE-SERVICE-VERIFIED on any surface in this track
  // (mock, LocalStack, or aws/live without separate evidenced verification path).
  if (surface.liveServiceVerified === true) {
    throw new Error(
      "Cloud KMS honesty: liveServiceVerified must be false until evidenced LIVE-SERVICE-VERIFIED path exists",
    );
  }

  const isMock =
    surface.backend === "mock" ||
    surface.provider === "cloud-kms-mock" ||
    surface.mode === "fixture-mock";

  // LocalStack soak is live-adapter wiring only — never LIVE-SERVICE-VERIFIED invent
  // (already covered by unconditional liveServiceVerified reject above).
  if (isMock || surface.localStack === true) {
    if (surface.live === true && isMock) {
      throw new Error("Cloud KMS honesty: mock/fixture-mock must keep live:false");
    }
    if (surface.promotionEligible === true && isMock) {
      throw new Error(
        "Cloud KMS honesty: fixture-mock/mock must not be promotionEligible",
      );
    }
  }

  const textBlobs = [
    ...(surface.notes ?? []),
    ...(surface.honesty ? [surface.honesty] : []),
  ];
  for (const note of textBlobs) {
    if (noteClaimsCloudKmsInvent(note)) {
      throw new Error(`Cloud KMS honesty: notes invent live/FIPS/GATE: ${note}`);
    }
  }
}

export function cloudKmsHonestyBanners(options?: {
  backend?: string;
  localStack?: boolean;
}): string[] {
  const banners: string[] = [
    CLOUD_KMS_MOCK_NOT_LIVE_NOTE,
    CLOUD_KMS_NO_FIPS_WHOLE_PRODUCT_NOTE,
  ];
  if (options?.localStack || options?.backend === "aws") {
    banners.splice(1, 0, CLOUD_KMS_LOCALSTACK_NOT_PROD_NOTE);
  }
  return banners;
}
