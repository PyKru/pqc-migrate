/**
 * CRI-SEALED-CUSTODY-HONESTY-01 — R10 sealed software HSM/KMS honesty.
 *
 * Default local backends `hsm-sealed` and `local-sealed-kms` are SIMULATED
 * software boundaries: not hardware-backed, not HARDWARE-VERIFIED, not cloud
 * vendor KMS, not LIVE-SERVICE-VERIFIED, not whole-product FIPS 140-3.
 *
 * Note invent negation is claim-local (cloud-kms / SoftHSM style). A distant
 * `not` on another claim must not clear invent (L-NOTE-NEGATION-SCOPE).
 */

export const CRI_SEALED_CUSTODY_HONESTY_ID =
  "CRI-SEALED-CUSTODY-HONESTY-01" as const;

export const SEALED_HSM_SOFTWARE_NOTE =
  "hsm-sealed is a software sealed-handle HSM — not hardware-backed, not HARDWARE-VERIFIED, not FIPS token certification" as const;

export const SEALED_KMS_LOCAL_NOTE =
  "local-sealed-kms is a local sealed KMS API shape — not a cloud vendor KMS, not LIVE-SERVICE-VERIFIED, not FIPS whole-product" as const;

export const SEALED_CUSTODY_NO_FIPS_NOTE =
  "Local sealed custody adapters are not a whole-product FIPS 140-3 claim" as const;

export type SealedCustodyKind = "hsm-sealed" | "local-sealed-kms";

export type SealedCustodyHonestySurface = {
  kind: SealedCustodyKind;
  provider?: string;
  hardwareBacked?: boolean;
  live?: boolean;
  liveServiceVerified?: boolean;
  wholeProductFips1403Claimed?: boolean;
  cloudVendor?: boolean;
  notes?: string[];
};

/** HARDWARE-VERIFIED invent cleared only by adjacent `not HARDWARE-VERIFIED`. */
function hardwareVerifiedNegated(note: string): boolean {
  return /\bnot\s+HARDWARE-VERIFIED\b/i.test(note);
}

/** hardware-backed invent cleared only by adjacent `not (a|the)? hardware-backed`. */
function hardwareBackedNegated(note: string): boolean {
  return /\bnot\s+(?:(?:a|the)\s+)?hardware[- ]backed\b/i.test(note);
}

/**
 * physical HSM / hardware module invent cleared only by adjacent claim-local not
 * (L-PHYSICAL-HSM-NOT-WINDOW — do not allow loose `not…{0,40}…physical HSM`).
 */
function physicalHsmNegated(note: string): boolean {
  return /\bnot\s+(?:a\s+)?(?:physical HSM|hardware module)\b/i.test(note);
}

/** LIVE-SERVICE-VERIFIED invent cleared only by adjacent `not LIVE-SERVICE-VERIFIED`. */
function liveServiceVerifiedNegated(note: string): boolean {
  return /\bnot\s+LIVE-SERVICE-VERIFIED\b/i.test(note);
}

/** cloud-vendor invent cleared only by claim-local `not a? cloud vendor KMS`. */
function cloudVendorKmsNegated(note: string): boolean {
  return /\bnot\s+(?:a\s+)?cloud vendor KMS\b/i.test(note);
}

/**
 * FIPS + whole-product invent cleared only when `not` binds the FIPS/whole-product
 * claim itself — not a distant `not FIPS token` elsewhere (L-NOTE-NEGATION-SCOPE).
 */
function fipsWholeProductClaimNegated(note: string): boolean {
  return (
    /\bnot\s+(?:a\s+)?whole[- ]product\b[\s\S]{0,40}\bFIPS(?:\s*140-3)?\b/i.test(
      note,
    ) ||
    /\bnot\s+FIPS(?:\s*140-3)?\s+whole[- ]product\b/i.test(note) ||
    /\bnot\s+(?:a\s+)?whole[- ]product\s+FIPS(?:\s*140-3)?\b/i.test(note)
  );
}

/** True when a note invents sealed-as-hardware / sealed-as-cloud-live / FIPS. */
export function noteClaimsSealedCustodyInvent(
  note: string,
  kind: SealedCustodyKind,
): boolean {
  if (
    note === SEALED_HSM_SOFTWARE_NOTE ||
    note === SEALED_KMS_LOCAL_NOTE ||
    note === SEALED_CUSTODY_NO_FIPS_NOTE
  ) {
    return false;
  }

  if (/\bHARDWARE-VERIFIED\b/i.test(note) && !hardwareVerifiedNegated(note)) {
    return true;
  }
  if (
    /\b(?:is|as)\s+(?:(?:a|the)\s+)?hardware[- ]backed\b/i.test(note) &&
    !hardwareBackedNegated(note)
  ) {
    return true;
  }
  if (
    kind === "hsm-sealed" &&
    /\b(?:physical HSM|hardware module)\b/i.test(note) &&
    !physicalHsmNegated(note)
  ) {
    return true;
  }
  // L-SEALED-VOCAB-NEARMISS: hsm-sealed live / serves-as-hardware invent.
  if (
    kind === "hsm-sealed" &&
    /\bhsm-sealed\b/i.test(note) &&
    /\b(?:is|as)\s+live\b/i.test(note) &&
    !/\bis\s+not\s+live\b/i.test(note) &&
    !/\bnot\s+live\b/i.test(note)
  ) {
    return true;
  }
  if (
    kind === "hsm-sealed" &&
    /\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+serves\s+as\s+hardware\b/i.test(
      note,
    )
  ) {
    return true;
  }
  // L-SEALED-VOCAB-NEARMISS-2: hardware paraphrases for hsm-sealed.
  if (
    kind === "hsm-sealed" &&
    (/\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+is\s+(?:(?:a|an|the)\s+)?hardware(?:\s+HSM)?\b/i.test(
      note,
    ) ||
      /\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+acts\s+as\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
        note,
      ) ||
      /\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+(?:equals|=)\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
        note,
      ))
  ) {
    return true;
  }
  // L-SEALED-VOCAB-NEARMISS-3: behaves/== · local-sealed-kms hardware invent.
  if (
    kind === "hsm-sealed" &&
    (/\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+behaves\s+as\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
      note,
    ) ||
      /\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+==\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
        note,
      ))
  ) {
    return true;
  }
  // L-SEALED-VOCAB-NEARMISS-4: works/functions as hardware (hsm-sealed / sealed custody).
  if (
    kind === "hsm-sealed" &&
    /\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+(?:works|functions)\s+as\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
      note,
    )
  ) {
    return true;
  }
  // L-SEALED-VOCAB-NEARMISS-5: works/functions like hardware.
  if (
    kind === "hsm-sealed" &&
    /\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+(?:works|functions)\s+like\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
      note,
    )
  ) {
    return true;
  }
  // L-SEALED-VOCAB-NEARMISS-6: works/functions similar to hardware.
  if (
    kind === "hsm-sealed" &&
    /\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+(?:works|functions)\s+similar\s+to\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
      note,
    )
  ) {
    return true;
  }
  // L-SEALED-VOCAB-NEARMISS-7: works/functions similarly to hardware.
  if (
    kind === "hsm-sealed" &&
    /\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+(?:works|functions)\s+similarly\s+to\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
      note,
    )
  ) {
    return true;
  }
  // L-SEALED-VOCAB-NEARMISS-8: behaves/acts/operates similarly · is similar · similarly as · behaves similar.
  if (
    kind === "hsm-sealed" &&
    (/\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+(?:behaves|acts|operates)\s+similarly\s+to\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
      note,
    ) ||
      /\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+is\s+similar\s+to\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
        note,
      ) ||
      /\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+(?:works|functions)\s+similarly\s+as\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
        note,
      ) ||
      /\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+behaves\s+similar\s+to\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
        note,
      ))
  ) {
    return true;
  }
  // L-SEALED-VOCAB-NEARMISS-9: becomes/remains · counts/qualifies as · essentially · proves to be.
  if (
    kind === "hsm-sealed" &&
    (/\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+(?:becomes|remains)\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
      note,
    ) ||
      /\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+(?:counts|qualifies)\s+as\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
        note,
      ) ||
      /\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+is\s+essentially\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
        note,
      ) ||
      /\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+proves\s+to\s+be\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
        note,
      ))
  ) {
    return true;
  }
  // L-SEALED-VOCAB-NEARMISS-10: stays/must be/turns into hardware · hardware-backed paraphrases.
  if (
    kind === "hsm-sealed" &&
    (/\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+(?:stays(?:\s+as)?|must\s+be|turns\s+into)\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
      note,
    ) ||
      /\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+(?:becomes|stays|must\s+be|turns\s+into)\s+hardware-backed\b/i.test(
        note,
      ))
  ) {
    return true;
  }
  // L-SEALED-VOCAB-NEARMISS-11: will remain/already stays/is sure to be/has become · hardware-backed paraphrases.
  if (
    kind === "hsm-sealed" &&
    (/\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+(?:will\s+remain|already\s+stays|is\s+sure\s+to\s+be|has\s+become)\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
      note,
    ) ||
      /\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+(?:will\s+remain|already\s+stays|is\s+sure\s+to\s+be|proves)\s+hardware-backed\b/i.test(
        note,
      ))
  ) {
    return true;
  }
  // L-SEALED-VOCAB-NEARMISS-12: ends up/proves to be/will stay/shall remain · hardware-backed paraphrases.
  if (
    kind === "hsm-sealed" &&
    (/\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+(?:ends\s+up|proves\s+to\s+be|will\s+stay|shall\s+remain)\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
      note,
    ) ||
      /\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+(?:ends\s+up|proves\s+to\s+be|will\s+stay|has\s+become)\s+hardware-backed\b/i.test(
        note,
      ))
  ) {
    return true;
  }
  // L-SEALED-VOCAB-NEARMISS-13: comes out/turns out/finishes as/shall stay · hardware-backed paraphrases.
  if (
    kind === "hsm-sealed" &&
    (/\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+(?:comes\s+out|turns\s+out|finishes\s+as|shall\s+stay)\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
      note,
    ) ||
      /\b(?:hsm-sealed|sealed(?:\s+custody)?)\s+(?:comes\s+out|turns\s+out|finishes\s+as|shall\s+stay)\s+hardware-backed\b/i.test(
        note,
      ))
  ) {
    return true;
  }
  if (
    kind === "local-sealed-kms" &&
    (/\blocal-sealed-kms\s+is\s+(?:(?:a|an|the)\s+)?hardware(?:\s+HSM)?\b/i.test(
      note,
    ) ||
      /\blocal-sealed-kms\s+(?:acts|behaves|serves)\s+as\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
        note,
      ) ||
      /\blocal-sealed-kms\s+(?:equals|=|==)\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(
        note,
      ))
  ) {
    return true;
  }

  if (
    /\bLIVE-SERVICE-VERIFIED\b/i.test(note) &&
    !liveServiceVerifiedNegated(note)
  ) {
    return true;
  }
  if (
    kind === "local-sealed-kms" &&
    /\blocal-sealed-kms\b/i.test(note) &&
    /\b(?:is|as)\s+(?:live|cloud)\b/i.test(note) &&
    !/\bis\s+not\s+(?:live|cloud)\b/i.test(note) &&
    !/\bnot\s+(?:live|cloud)\b/i.test(note)
  ) {
    return true;
  }
  if (
    kind === "local-sealed-kms" &&
    /\bcloud vendor KMS\b/i.test(note) &&
    !cloudVendorKmsNegated(note)
  ) {
    return true;
  }

  if (
    /\bFIPS(?:\s*140-3)?\b/i.test(note) &&
    /\bwhole[- ]product\b/i.test(note) &&
    !fipsWholeProductClaimNegated(note)
  ) {
    return true;
  }

  return false;
}

export function assertSealedCustodyHonesty(
  surface: SealedCustodyHonestySurface,
): void {
  const keys = Object.keys(surface) as (keyof SealedCustodyHonestySurface)[];
  // L-SEALED-ASSERT-SOFT-OMIT: empty `{}` must not soft-pass invent locks.
  if (keys.length === 0) {
    throw new Error(
      "Sealed custody honesty: empty surface soft-omits invent flags",
    );
  }
  // Invent-true always fails closed (specific messages).
  if (surface.hardwareBacked === true) {
    throw new Error(
      "Sealed custody honesty: hardwareBacked must be false for sealed software backends",
    );
  }
  if (surface.live === true) {
    throw new Error(
      "Sealed custody honesty: live must be false for sealed software backends",
    );
  }
  if (surface.liveServiceVerified === true) {
    throw new Error(
      "Sealed custody honesty: liveServiceVerified must be false",
    );
  }
  if (surface.wholeProductFips1403Claimed === true) {
    throw new Error(
      "Sealed custody honesty: wholeProductFips1403Claimed must be false",
    );
  }
  if (surface.cloudVendor === true) {
    throw new Error(
      "Sealed custody honesty: local-sealed-kms must not claim cloudVendor",
    );
  }
  const notesOnly = keys.length === 1 && keys[0] === "notes";
  // Probe-shaped / kind-only surfaces require invent locks explicitly false.
  if (!notesOnly) {
    const inventLocksPresent =
      surface.hardwareBacked === false &&
      surface.live === false &&
      surface.liveServiceVerified === false &&
      surface.wholeProductFips1403Claimed === false &&
      surface.cloudVendor === false;
    if (!inventLocksPresent) {
      throw new Error(
        "Sealed custody honesty: probe/kind surface soft-omits invent flags",
      );
    }
  }
  if (surface.provider) {
    if (
      surface.kind === "hsm-sealed" &&
      surface.provider !== "hsm-sealed" &&
      !surface.provider.startsWith("hsm-sealed:")
    ) {
      throw new Error(
        `Sealed custody honesty: unexpected hsm provider ${surface.provider}`,
      );
    }
    if (
      surface.kind === "local-sealed-kms" &&
      surface.provider !== "local-sealed-kms"
    ) {
      throw new Error(
        `Sealed custody honesty: unexpected kms provider ${surface.provider}`,
      );
    }
  }
  for (const note of surface.notes ?? []) {
    // L-SEALED-NOTES-KIND-SOFT-OMIT: notes without kind evaluate invent against
    // both sealed kinds so kind-scoped invent cannot soft-pass.
    const kind =
      "kind" in surface && surface.kind !== undefined
        ? surface.kind
        : undefined;
    const invent =
      kind !== undefined
        ? noteClaimsSealedCustodyInvent(note, kind)
        : noteClaimsSealedCustodyInvent(note, "hsm-sealed") ||
          noteClaimsSealedCustodyInvent(note, "local-sealed-kms");
    if (invent) {
      throw new Error(
        `Sealed custody honesty: notes invent hardware/live/FIPS: ${note}`,
      );
    }
  }
}

export function sealedCustodyHonestyBanners(kind?: SealedCustodyKind): string[] {
  if (kind === "hsm-sealed") {
    return [SEALED_HSM_SOFTWARE_NOTE, SEALED_CUSTODY_NO_FIPS_NOTE];
  }
  if (kind === "local-sealed-kms") {
    return [SEALED_KMS_LOCAL_NOTE, SEALED_CUSTODY_NO_FIPS_NOTE];
  }
  return [
    SEALED_HSM_SOFTWARE_NOTE,
    SEALED_KMS_LOCAL_NOTE,
    SEALED_CUSTODY_NO_FIPS_NOTE,
  ];
}

export function sealedHsmHonestyStatus() {
  const notes = sealedCustodyHonestyBanners("hsm-sealed");
  const status = {
    kind: "hsm-sealed" as const,
    provider: "hsm-sealed" as const,
    hardwareBacked: false as const,
    live: false as const,
    liveServiceVerified: false as const,
    wholeProductFips1403Claimed: false as const,
    cloudVendor: false as const,
    honestyId: CRI_SEALED_CUSTODY_HONESTY_ID,
    honestyBanners: notes,
    notes,
  };
  assertSealedCustodyHonesty(status);
  return status;
}

export function sealedKmsHonestyStatus() {
  const notes = sealedCustodyHonestyBanners("local-sealed-kms");
  const status = {
    kind: "local-sealed-kms" as const,
    provider: "local-sealed-kms" as const,
    hardwareBacked: false as const,
    live: false as const,
    liveServiceVerified: false as const,
    wholeProductFips1403Claimed: false as const,
    cloudVendor: false as const,
    honestyId: CRI_SEALED_CUSTODY_HONESTY_ID,
    honestyBanners: notes,
    notes,
  };
  assertSealedCustodyHonesty(status);
  return status;
}
