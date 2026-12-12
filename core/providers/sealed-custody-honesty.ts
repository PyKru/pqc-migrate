/**
 * CRI-SEALED-CUSTODY-HONESTY-01 — R10 sealed software HSM/KMS honesty.
 *
 * Default local backends `hsm-sealed` and `local-sealed-kms` are SIMULATED
 * software boundaries: not hardware-backed, not HARDWARE-VERIFIED, not cloud
 * vendor KMS, not LIVE-SERVICE-VERIFIED, not whole-product FIPS 140-3.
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

function noteHasClaimLocalHardwareNegation(note: string): boolean {
  return (
    /\bnot\s+HARDWARE-VERIFIED\b/i.test(note) ||
    /\bnot\s+hardware[- ]backed\b/i.test(note) ||
    /(?:≠|!=).{0,40}\bhardware\b/i.test(note)
  );
}

function noteHasClaimLocalLiveNegation(note: string): boolean {
  return (
    /\bnot\s+LIVE-SERVICE-VERIFIED\b/i.test(note) ||
    /\bnot\b[\s\S]{0,40}\bcloud vendor\b/i.test(note) ||
    /(?:≠|!=).{0,40}\b(?:live|cloud)\b/i.test(note)
  );
}

function noteHasClaimLocalFipsNegation(note: string): boolean {
  return (
    /\bnot\b[\s\S]{0,40}\b(?:a\s+)?whole[- ]product\b[\s\S]{0,40}\bFIPS(?:\s*140-3)?\b/i.test(
      note,
    ) ||
    /\bnot\b[\s\S]{0,40}\bFIPS(?:\s*140-3)?\b/i.test(note) ||
    /\bnot\s+FIPS\s+token\b/i.test(note)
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

  if (
    /\bHARDWARE-VERIFIED\b/i.test(note) &&
    !noteHasClaimLocalHardwareNegation(note)
  ) {
    return true;
  }
  if (
    /\b(?:is|as)\s+hardware[- ]backed\b/i.test(note) &&
    !noteHasClaimLocalHardwareNegation(note)
  ) {
    return true;
  }
  if (
    kind === "hsm-sealed" &&
    /\bhsm-sealed\b/i.test(note) &&
    /\b(?:physical HSM|hardware module)\b/i.test(note) &&
    !noteHasClaimLocalHardwareNegation(note) &&
    !/\bnot\b/i.test(note)
  ) {
    return true;
  }

  if (
    /\bLIVE-SERVICE-VERIFIED\b/i.test(note) &&
    !noteHasClaimLocalLiveNegation(note)
  ) {
    return true;
  }
  if (
    kind === "local-sealed-kms" &&
    /\blocal-sealed-kms\b/i.test(note) &&
    /\b(?:is|as)\s+(?:live|cloud)\b/i.test(note) &&
    !noteHasClaimLocalLiveNegation(note)
  ) {
    return true;
  }
  if (
    kind === "local-sealed-kms" &&
    /\bcloud vendor KMS\b/i.test(note) &&
    !noteHasClaimLocalLiveNegation(note) &&
    !/\bnot\b/i.test(note)
  ) {
    return true;
  }

  if (
    /\bFIPS(?:\s*140-3)?\b/i.test(note) &&
    /\bwhole[- ]product\b/i.test(note) &&
    !noteHasClaimLocalFipsNegation(note)
  ) {
    return true;
  }

  return false;
}

export function assertSealedCustodyHonesty(
  surface: SealedCustodyHonestySurface,
): void {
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
    if (noteClaimsSealedCustodyInvent(note, surface.kind)) {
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
