/**
 * CRI-CLOUD-KMS-HONESTY-01 — R10 cloud-kms mock≠live / LocalStack≠prod honesty.
 *
 * Account-less `cloud-kms-mock` and fixture-mock soak never invent LIVE-SERVICE-VERIFIED
 * or GATE `0.2.0-cloud` promotion. LocalStack ≠ customer AWS compliance. Cloud CMK/HSM
 * wrap ≠ whole-product FIPS 140-3 claim.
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
  // Bare LIVE-SERVICE-VERIFIED without same-note negation.
  if (
    /\bLIVE-SERVICE-VERIFIED\b/i.test(note) &&
    !/\bnot\s+LIVE-SERVICE-VERIFIED\b/i.test(note)
  ) {
    return true;
  }
  // Mock claimed as live vendor / production AWS.
  if (
    /\bcloud-kms-mock\b/i.test(note) &&
    /\b(?:is|as)\s+live\b/i.test(note) &&
    !/\bnot\b.{0,40}\blive\b/i.test(note)
  ) {
    return true;
  }
  // LocalStack claimed as production AWS / customer compliance without negation.
  if (
    /\bLocalStack\b/i.test(note) &&
    /\b(?:production AWS|customer AWS compliance)\b/i.test(note) &&
    !/\b(?:≠|!=|not)\b/i.test(note)
  ) {
    return true;
  }
  // Positive whole-product FIPS invent without negation.
  if (
    /\bwhole[- ]product FIPS(?:\s*140-3)?\b/i.test(note) &&
    !/\bnot\b.{0,60}\bFIPS\b/i.test(note)
  ) {
    return true;
  }
  // Fixture-mock claimed GATE-promoted.
  if (
    /\bfixture-mock\b/i.test(note) &&
    /\b(?:GATE\s*)?0\.2\.0-cloud\b/i.test(note) &&
    /\bpromot(?:e|es|ed|ion)\b/i.test(note) &&
    !/\b(?:do not|never|not)\b/i.test(note)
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

  const isMock =
    surface.backend === "mock" ||
    surface.provider === "cloud-kms-mock" ||
    surface.mode === "fixture-mock";

  if (isMock) {
    if (surface.live === true) {
      throw new Error("Cloud KMS honesty: mock/fixture-mock must keep live:false");
    }
    if (surface.liveServiceVerified === true) {
      throw new Error(
        "Cloud KMS honesty: mock must not claim LIVE-SERVICE-VERIFIED",
      );
    }
    if (surface.promotionEligible === true) {
      throw new Error(
        "Cloud KMS honesty: fixture-mock/mock must not be promotionEligible",
      );
    }
  }

  if (surface.mode === "fixture-mock" && surface.promotionEligible !== false) {
    // Only enforce when the field is present on soak-shaped surfaces.
    if (surface.promotionEligible === true) {
      throw new Error(
        "Cloud KMS honesty: fixture-mock must set promotionEligible:false",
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
