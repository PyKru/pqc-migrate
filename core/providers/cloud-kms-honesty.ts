/**
 * CRI-CLOUD-KMS-HONESTY-01 — R10 cloud-kms mock≠live / LocalStack≠prod honesty.
 *
 * Account-less `cloud-kms-mock` and fixture-mock soak never invent LIVE-SERVICE-VERIFIED
 * or GATE `0.2.0-cloud` promotion. LocalStack ≠ customer AWS compliance. Cloud CMK/HSM
 * wrap ≠ whole-product FIPS 140-3 claim.
 *
 * `liveServiceVerified` stays false for all surfaces in this track until a separately
 * evidenced LIVE-SERVICE-VERIFIED path exists (mock/LocalStack never qualify).
 *
 * Note invent negation is claim-local (SoftHSM-style). A distant `not` / `never` /
 * `do not` elsewhere in the same note must not mask an invent phrase
 * (L-NOTE-NEGATION-SCOPE).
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
 * Honesty negation operators anywhere in a note. `≠` / `!=` are non-word symbols —
 * do not wrap them in `\b`. Prefer claim-local helpers for invent masking.
 */
export function noteHasHonestyNegation(note: string): boolean {
  return /(?:≠|!=|\bnot\b|\bnever\b|\bdo not\b)/i.test(note);
}

/** LIVE-SERVICE-VERIFIED invent cleared only by adjacent `not LIVE-SERVICE-VERIFIED`. */
function liveServiceVerifiedNegated(note: string): boolean {
  return /\bnot\s+LIVE-SERVICE-VERIFIED\b/i.test(note);
}

/**
 * LocalStack↔AWS invent cleared by claim-local ≠ / != / is not / not … AWS
 * binding LocalStack to the AWS claim (L-NOTE-NEQ without whole-note mask).
 */
function localStackAwsClaimNegated(note: string): boolean {
  return (
    /\bLocalStack\b[\s\S]{0,100}(?:≠|!=)[\s\S]{0,100}\b(?:production|prod|customer)\s+AWS\b/i.test(
      note,
    ) ||
    /\b(?:production|prod|customer)\s+AWS\b[\s\S]{0,100}(?:≠|!=)[\s\S]{0,100}\bLocalStack\b/i.test(
      note,
    ) ||
    /\bLocalStack\b[\s\S]{0,80}\bis\s+not\s+(?:production|prod|customer)\s+AWS\b/i.test(
      note,
    ) ||
    /\bLocalStack\b[\s\S]{0,80}\bnot\s+(?:production|prod|customer)\s+AWS\b/i.test(
      note,
    )
  );
}

/** FIPS + whole-product invent cleared only when `not` binds near those tokens. */
function fipsWholeProductClaimNegated(note: string): boolean {
  return (
    /\bnot\b[\s\S]{0,40}\b(?:a\s+)?whole[- ]product\b[\s\S]{0,40}\bFIPS(?:\s*140-3)?\b/i.test(
      note,
    ) ||
    /\bnot\b[\s\S]{0,40}\bFIPS(?:\s*140-3)?\b[\s\S]{0,40}\bwhole[- ]product\b/i.test(
      note,
    ) ||
    /\bnot\b[\s\S]{0,60}\bwhole[- ]product\s+FIPS(?:\s*140-3)?\b/i.test(note) ||
    /\bnot\b[\s\S]{0,40}\bFIPS\s+whole[- ]product\b/i.test(note)
  );
}

/**
 * GATE 0.2.0-cloud + promote invent cleared only by promote-local negation
 * (`do not promote`, `never promoted`, `not … promotion`, `not GATE …`).
 */
function gatePromoteClaimNegated(note: string): boolean {
  // L-GATE-NOT-WINDOW: require claim-local forms — do not allow a loose
  // `not … promot` window (e.g. "not sure: GATE 0.2.0-cloud promoted").
  return (
    /\bdo not\s+promot(?:e|es|ed|ion)\b/i.test(note) ||
    /\bnever\s+promot(?:e|es|ed|ion)\b/i.test(note) ||
    /\bnot\s+(?:GATE\s*)?0\.2\.0-cloud\b[\s\S]{0,40}\bpromot(?:e|es|ed|ion)\b/i.test(
      note,
    ) ||
    /\bnot\s+promot(?:e|es|ed|ion)\b/i.test(note)
  );
}

/**
 * True when a single note invents mock-as-live / LocalStack-as-prod / FIPS whole-product.
 * Evaluated per note so shared honesty banners cannot mask invents.
 * Negation is claim-local — distant not/never/do not do not clear invent (L-NOTE-NEGATION-SCOPE).
 */
export function noteClaimsCloudKmsInvent(note: string): boolean {
  if (
    note === CLOUD_KMS_MOCK_NOT_LIVE_NOTE ||
    note === CLOUD_KMS_LOCALSTACK_NOT_PROD_NOTE ||
    note === CLOUD_KMS_NO_FIPS_WHOLE_PRODUCT_NOTE
  ) {
    return false;
  }

  // Bare LIVE-SERVICE-VERIFIED without claim-local `not LIVE-SERVICE-VERIFIED`.
  if (
    /\bLIVE-SERVICE-VERIFIED\b/i.test(note) &&
    !liveServiceVerifiedNegated(note)
  ) {
    return true;
  }
  // Mock claimed as live vendor without claim-local live negation.
  if (
    /\bcloud-kms-mock\b/i.test(note) &&
    /\b(?:is|as)\s+live\b/i.test(note) &&
    !/\bnot\b[\s\S]{0,40}\blive\b/i.test(note)
  ) {
    return true;
  }
  // LocalStack claimed as production/prod/customer AWS without claim-local ≠/!=/not.
  if (
    /\bLocalStack\b/i.test(note) &&
    /\b(?:production|prod|customer)\s+AWS\b/i.test(note) &&
    !localStackAwsClaimNegated(note)
  ) {
    return true;
  }
  // Positive whole-product FIPS invent (either word order) without claim-local not.
  if (
    /\bFIPS(?:\s*140-3)?\b/i.test(note) &&
    /\bwhole[- ]product\b/i.test(note) &&
    !fipsWholeProductClaimNegated(note)
  ) {
    return true;
  }
  // Positive GATE 0.2.0-cloud promotion invent without promote-local negation.
  if (
    /\b(?:GATE\s*)?0\.2\.0-cloud\b/i.test(note) &&
    /\bpromot(?:e|es|ed|ion)\b/i.test(note) &&
    !gatePromoteClaimNegated(note)
  ) {
    return true;
  }
  // L-CLOUD-VOCAB-NEARMISS-2: residual live/GATE/LocalStack/FIPS/mock paraphrases.
  if (
    /\blive\s+AWS\s+KMS\b/i.test(note) ||
    /\bAWS\s+KMS\s+is\s+live\b/i.test(note) ||
    (/\bGATE\s+promot(?:e|es|ed|ion)\b/i.test(note) &&
      !gatePromoteClaimNegated(note)) ||
    (/\bLocalStack\b/i.test(note) &&
      /\bis\s+production\b/i.test(note) &&
      !localStackAwsClaimNegated(note) &&
      !/\bis\s+not\s+production\b/i.test(note)) ||
    /\bFIPS\s*140-3\s+validated\s+modules?\b/i.test(note) ||
    (/\bmock\b/i.test(note) &&
      /\b(?:is|as)\s+live\b/i.test(note) &&
      !/\bis\s+not\s+live\b/i.test(note) &&
      !/\bnot\s+live\b/i.test(note))
  ) {
    return true;
  }
  // L-CLOUD-VOCAB-NEARMISS-3: hyphenated AWS-KMS / past GATE / LocalStack=prod.
  if (
    (/\bAWS-KMS\s+is\s+live\b/i.test(note) &&
      !/\bis\s+not\s+live\b/i.test(note) &&
      !/\bnot\s+live\b/i.test(note)) ||
    (/\bGATE\s+was\s+promot(?:ed|ion)\b/i.test(note) &&
      !gatePromoteClaimNegated(note)) ||
    (/\bLocalStack\b/i.test(note) &&
      /\bis\s+prod\b/i.test(note) &&
      !localStackAwsClaimNegated(note) &&
      !/\bis\s+not\s+prod\b/i.test(note)) ||
    (/\bLocalStack\b/i.test(note) &&
      /\bequals\s+production\b/i.test(note) &&
      !localStackAwsClaimNegated(note) &&
      !/\bnot\s+equals?\s+production\b/i.test(note))
  ) {
    return true;
  }
  // L-CLOUD-VOCAB-NEARMISS-4: AWS KMS equals prod · LocalStack ==/equals prod.
  if (
    (/\bAWS(?:\s+|-)KMS\s+equals\s+(?:production|prod)\b/i.test(note) &&
      !/\bnot\s+equals?\s+(?:production|prod)\b/i.test(note)) ||
    (/\bLocalStack\b/i.test(note) &&
      /==\s+(?:production|prod)\b/i.test(note) &&
      !localStackAwsClaimNegated(note) &&
      !/\bnot\s+==\s+(?:production|prod)\b/i.test(note)) ||
    (/\bLocalStack\b/i.test(note) &&
      /\bequals\s+prod\b/i.test(note) &&
      !localStackAwsClaimNegated(note) &&
      !/\bnot\s+equals?\s+prod\b/i.test(note))
  ) {
    return true;
  }
  // L-CLOUD-VOCAB-NEARMISS-5: AWS KMS =|== production|prod.
  if (
    /\bAWS(?:\s+|-)KMS\s+(?:=|==)\s+(?:production|prod)\b/i.test(note) &&
    !/\bnot\s+(?:=|==)\s+(?:production|prod)\b/i.test(note)
  ) {
    return true;
  }
  // L-CLOUD-VOCAB-NEARMISS-6: AWS KMS === production|prod.
  if (
    /\bAWS(?:\s+|-)KMS\s+===\s+(?:production|prod)\b/i.test(note) &&
    !/\bnot\s+===\s+(?:production|prod)\b/i.test(note)
  ) {
    return true;
  }
  // L-CLOUD-VOCAB-NEARMISS-7: AWS KMS ==== production|prod.
  if (
    /\bAWS(?:\s+|-)KMS\s+====\s+(?:production|prod)\b/i.test(note) &&
    !/\bnot\s+====\s+(?:production|prod)\b/i.test(note)
  ) {
    return true;
  }
  // L-CLOUD-VOCAB-NEARMISS-8: acts/runs/behaves as · will/shall/is going to be · ===== · ==== the.
  if (
    (/\bAWS(?:\s+|-)KMS\s+(?:acts|runs|behaves)\s+as\s+(?:(?:a|an|the)\s+)?(?:production|prod)\b/i.test(
      note,
    ) &&
      !/\bnot\s+(?:acts|runs|behaves)\s+as\s+(?:(?:a|an|the)\s+)?(?:production|prod)\b/i.test(
        note,
      )) ||
    (/\bAWS(?:\s+|-)KMS\s+(?:will|shall|is\s+going\s+to)\s+be\s+(?:(?:a|an|the)\s+)?(?:production|prod)\b/i.test(
      note,
    ) &&
      !/\bnot\s+(?:will|shall|is\s+going\s+to)\s+be\s+(?:(?:a|an|the)\s+)?(?:production|prod)\b/i.test(
        note,
      )) ||
    (/\bAWS(?:\s+|-)KMS\s+=====\s+(?:production|prod)\b/i.test(note) &&
      !/\bnot\s+=====\s+(?:production|prod)\b/i.test(note)) ||
    (/\bAWS(?:\s+|-)KMS\s+====\s+(?:a|an|the)\s+(?:production|prod)\b/i.test(
      note,
    ) &&
      !/\bnot\s+====\s+(?:a|an|the)\s+(?:production|prod)\b/i.test(note))
  ) {
    return true;
  }
  // L-CLOUD-VOCAB-NEARMISS-9: becomes/remains/already is/serves as · ====== · ===== the.
  if (
    (/\bAWS(?:\s+|-)KMS\s+(?:becomes|remains|already\s+is|serves\s+as)\s+(?:(?:a|an|the)\s+)?(?:production|prod)\b/i.test(
      note,
    ) &&
      !/\bnot\s+(?:becomes|remains|already\s+is|serves\s+as)\s+(?:(?:a|an|the)\s+)?(?:production|prod)\b/i.test(
        note,
      )) ||
    (/\bAWS(?:\s+|-)KMS\s+======\s+(?:production|prod)\b/i.test(note) &&
      !/\bnot\s+======\s+(?:production|prod)\b/i.test(note)) ||
    (/\bAWS(?:\s+|-)KMS\s+=====\s+(?:a|an|the)\s+(?:production|prod)\b/i.test(
      note,
    ) &&
      !/\bnot\s+=====\s+(?:a|an|the)\s+(?:production|prod)\b/i.test(note))
  ) {
    return true;
  }
  // L-CLOUD-VOCAB-NEARMISS-10: stays/must|should be/proves/turns into · ======= · ====== the.
  if (
    (/\bAWS(?:\s+|-)KMS\s+(?:stays|proves|turns\s+into|(?:must|should)\s+be)\s+(?:(?:a|an|the)\s+)?(?:production|prod)\b/i.test(
      note,
    ) &&
      !/\bnot\s+(?:stays|proves|turns\s+into|(?:must|should)\s+be)\s+(?:(?:a|an|the)\s+)?(?:production|prod)\b/i.test(
        note,
      )) ||
    (/\bAWS(?:\s+|-)KMS\s+=======\s+(?:production|prod)\b/i.test(note) &&
      !/\bnot\s+=======\s+(?:production|prod)\b/i.test(note)) ||
    (/\bAWS(?:\s+|-)KMS\s+======\s+(?:a|an|the)\s+(?:production|prod)\b/i.test(
      note,
    ) &&
      !/\bnot\s+======\s+(?:a|an|the)\s+(?:production|prod)\b/i.test(note))
  ) {
    return true;
  }
  // L-CLOUD-VOCAB-NEARMISS-11: will remain/is sure to be/already stays/proves to be · ======== · ======= the.
  if (
    (/\bAWS(?:\s+|-)KMS\s+(?:will\s+remain|is\s+sure\s+to\s+be|already\s+stays|proves\s+to\s+be)\s+(?:(?:a|an|the)\s+)?(?:production|prod)\b/i.test(
      note,
    ) &&
      !/\bnot\s+(?:will\s+remain|is\s+sure\s+to\s+be|already\s+stays|proves\s+to\s+be)\s+(?:(?:a|an|the)\s+)?(?:production|prod)\b/i.test(
        note,
      )) ||
    (/\bAWS(?:\s+|-)KMS\s+========\s+(?:production|prod)\b/i.test(note) &&
      !/\bnot\s+========\s+(?:production|prod)\b/i.test(note)) ||
    (/\bAWS(?:\s+|-)KMS\s+=======\s+(?:a|an|the)\s+(?:production|prod)\b/i.test(
      note,
    ) &&
      !/\bnot\s+=======\s+(?:a|an|the)\s+(?:production|prod)\b/i.test(note))
  ) {
    return true;
  }
  // L-CLOUD-VOCAB-NEARMISS-12: ends up/has become/will stay/is bound to be/shall remain · ========= · ======== the.
  if (
    (/\bAWS(?:\s+|-)KMS\s+(?:ends\s+up|has\s+become|will\s+stay|is\s+bound\s+to\s+be|shall\s+remain)\s+(?:(?:a|an|the)\s+)?(?:production|prod)\b/i.test(
      note,
    ) &&
      !/\bnot\s+(?:ends\s+up|has\s+become|will\s+stay|is\s+bound\s+to\s+be|shall\s+remain)\s+(?:(?:a|an|the)\s+)?(?:production|prod)\b/i.test(
        note,
      )) ||
    (/\bAWS(?:\s+|-)KMS\s+=========\s+(?:production|prod)\b/i.test(note) &&
      !/\bnot\s+=========\s+(?:production|prod)\b/i.test(note)) ||
    (/\bAWS(?:\s+|-)KMS\s+========\s+(?:a|an|the)\s+(?:production|prod)\b/i.test(
      note,
    ) &&
      !/\bnot\s+========\s+(?:a|an|the)\s+(?:production|prod)\b/i.test(note))
  ) {
    return true;
  }
  // L-CLOUD-VOCAB-NEARMISS-13: comes out/turns out/finishes as/shall stay · ========== · ========= the.
  if (
    (/\bAWS(?:\s+|-)KMS\s+(?:comes\s+out|turns\s+out|finishes\s+as|shall\s+stay)\s+(?:(?:a|an|the)\s+)?(?:production|prod)\b/i.test(
      note,
    ) &&
      !/\bnot\s+(?:comes\s+out|turns\s+out|finishes\s+as|shall\s+stay)\s+(?:(?:a|an|the)\s+)?(?:production|prod)\b/i.test(
        note,
      )) ||
    (/\bAWS(?:\s+|-)KMS\s+==========\s+(?:production|prod)\b/i.test(note) &&
      !/\bnot\s+==========\s+(?:production|prod)\b/i.test(note)) ||
    (/\bAWS(?:\s+|-)KMS\s+=========\s+(?:a|an|the)\s+(?:production|prod)\b/i.test(
      note,
    ) &&
      !/\bnot\s+=========\s+(?:a|an|the)\s+(?:production|prod)\b/i.test(note))
  ) {
    return true;
  }
  return false;
}

export function assertCloudKmsHonesty(surface: CloudKmsHonestySurface): void {
  const keys = Object.keys(surface) as (keyof CloudKmsHonestySurface)[];
  // L-CLOUD-KMS-ASSERT-SOFT-OMIT: empty `{}` must not soft-pass invent locks.
  if (keys.length === 0) {
    throw new Error(
      "Cloud KMS honesty: empty surface soft-omits invent flags",
    );
  }
  const textOnly =
    keys.every((k) => k === "notes" || k === "honesty") && keys.length > 0;
  const isMock =
    surface.backend === "mock" ||
    surface.provider === "cloud-kms-mock" ||
    surface.mode === "fixture-mock";

  // Invent-true always fails closed (specific messages).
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
  if (surface.liveServiceVerified === true) {
    throw new Error(
      "Cloud KMS honesty: liveServiceVerified must be false until evidenced LIVE-SERVICE-VERIFIED path exists",
    );
  }
  if (isMock && surface.live === true) {
    throw new Error("Cloud KMS honesty: mock/fixture-mock must keep live:false");
  }
  if (isMock && surface.promotionEligible === true) {
    throw new Error(
      "Cloud KMS honesty: fixture-mock/mock must not be promotionEligible",
    );
  }

  // Probe/identity surfaces require invent locks explicitly false (not soft-omit).
  if (!textOnly) {
    const coreLocksPresent =
      surface.wholeProductFips1403Claimed === false &&
      surface.gatePromoted === false &&
      surface.liveServiceVerified === false;
    const mockLocksPresent =
      !isMock ||
      (surface.live === false && surface.promotionEligible === false);
    if (!coreLocksPresent || !mockLocksPresent) {
      throw new Error(
        "Cloud KMS honesty: probe/identity surface soft-omits invent flags",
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
  // L-BANNER-AWS: aws must not over-banner mock≠live or LocalStack≠prod.
  const banners: string[] = [];
  if (options?.backend !== "aws") {
    banners.push(CLOUD_KMS_MOCK_NOT_LIVE_NOTE);
  }
  if (options?.localStack === true) {
    banners.push(CLOUD_KMS_LOCALSTACK_NOT_PROD_NOTE);
  }
  banners.push(CLOUD_KMS_NO_FIPS_WHOLE_PRODUCT_NOTE);
  return banners;
}
