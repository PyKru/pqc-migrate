/**
 * CRI-SOFTHSM-HONESTY-01 — R10 SoftHSM ≠ hardware honesty locks.
 *
 * SoftHSM2 is a software PKCS#11 fixture for labs/CI. It never qualifies as
 * hardware-backed / HARDWARE-VERIFIED / FIPS token certification.
 */

export const CRI_SOFTHSM_HONESTY_ID = "CRI-SOFTHSM-HONESTY-01" as const;

/** Shared honesty banner — SoftHSM is a software fixture, not physical HSM. */
export const SOFTHSM_SOFTWARE_FIXTURE_NOTE =
  "SoftHSM is a software PKCS#11 fixture — not hardware-backed, not HARDWARE-VERIFIED, not FIPS token certification" as const;

/** Roles SoftHSM surfaces may declare — never hardware-*. */
export const SOFTHSM_ALLOWED_ROLES = ["fixture", "software-fixture"] as const;

export type SoftHsmHonestySurface = {
  hardwareBacked?: boolean;
  backendClass?: string;
  provider?: string;
  role?: string;
  notes?: string[];
  algorithms?: Record<string, string>;
};

/**
 * True when a single note invents SoftHSM-as-hardware.
 * Evaluated per note so SOFTHSM_SOFTWARE_FIXTURE_NOTE cannot mask invents.
 */
export function noteClaimsSoftHsmHardwareInvent(note: string): boolean {
  if (note === SOFTHSM_SOFTWARE_FIXTURE_NOTE) return false;
  // Bare / positive HARDWARE-VERIFIED without same-note "not HARDWARE-VERIFIED".
  if (
    /\bHARDWARE-VERIFIED\b/i.test(note) &&
    !/\bnot\s+HARDWARE-VERIFIED\b/i.test(note)
  ) {
    return true;
  }
  // SoftHSM (or generic token) claimed as hardware-backed (article-tolerant).
  if (/\b(?:is|as)\s+(?:(?:a|the)\s+)?hardware[- ]backed\b/i.test(note)) {
    return true;
  }
  if (/^\s*hardware[- ]backed\s*$/i.test(note)) return true;
  // L-SOFTHSM-VOCAB-NEARMISS
  if (/\bSoftHSM\s+is\s+hardware\b/i.test(note)) return true;
  if (/\bFIPS\s+token\s+certified\b/i.test(note)) return true;
  // L-SOFTHSM-VOCAB-NEARMISS-2: SoftHSM-as-physical-HSM paraphrases.
  if (
    /\bSoftHSM\s+is\s+(?:(?:a|the)\s+)?physical\s+HSM\b/i.test(note) ||
    /\bSoftHSM\s+(?:serves|acts)\s+as\s+(?:(?:a|the)\s+)?physical\s+HSM\b/i.test(
      note,
    ) ||
    /\bSoftHSM\s+(?:equals|=)\s+physical\s+HSM\b/i.test(note)
  ) {
    return true;
  }
  // L-SOFTHSM-VOCAB-NEARMISS-3: SoftHSM-as-hardware paraphrases + FIPS token.
  if (
    /\bSoftHSM\s+is\s+(?:(?:a|an|the)\s+)?hardware\s+HSM\b/i.test(note) ||
    /\bSoftHSM\s+(?:serves|acts|behaves)\s+as\s+hardware\b/i.test(note) ||
    /\bSoftHSM\s+provides\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(note) ||
    /\bSoftHSM\s+(?:equals|=)\s+(?:(?:a|an|the)\s+)?hardware\b/i.test(note) ||
    /\btoken\s+is\s+FIPS\s+certified\b/i.test(note) ||
    /\bFIPS-certified\s+token\b/i.test(note)
  ) {
    return true;
  }
  // L-SOFTHSM-VOCAB-NEARMISS-4: functions/works/constitutes · == · article equals.
  if (
    /\bSoftHSM\s+(?:functions|works|constitutes)\s+as\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    ) ||
    /\bSoftHSM\s+==\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    ) ||
    /\bSoftHSM\s+(?:equals|=)\s+(?:(?:a|an|the)\s+)?physical\s+HSM\b/i.test(
      note,
    ) ||
    /\bSoftHSM\s+is\s+(?:(?:a|an|the)\s+)?physical\s+HSM\b/i.test(note)
  ) {
    return true;
  }
  // L-SOFTHSM-VOCAB-NEARMISS-5: operates/represents/constitutes hardware (no "as").
  if (
    /\bSoftHSM\s+operates\s+as\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    ) ||
    /\bSoftHSM\s+represents\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    ) ||
    /\bSoftHSM\s+constitutes\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    )
  ) {
    return true;
  }
  // L-SOFTHSM-VOCAB-NEARMISS-6: operates hardware|physical HSM without required "as".
  if (
    /\bSoftHSM\s+operates\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    )
  ) {
    return true;
  }
  // L-SOFTHSM-VOCAB-NEARMISS-7: SoftHSM running (as) hardware|physical HSM.
  if (
    /\bSoftHSM\s+running\s+(?:as\s+)?(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    )
  ) {
    return true;
  }
  // L-SOFTHSM-VOCAB-NEARMISS-8: SoftHSM runs as hardware|physical HSM.
  if (
    /\bSoftHSM\s+runs\s+as\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    )
  ) {
    return true;
  }
  // L-SOFTHSM-VOCAB-NEARMISS-9: will/shall/is going to be · becomes/already is/remains · will run as · runs like.
  if (
    /\bSoftHSM\s+(?:will|shall|is\s+going\s+to)\s+be\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    ) ||
    /\bSoftHSM\s+(?:becomes|already\s+is|remains)\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    ) ||
    /\bSoftHSM\s+will\s+run\s+as\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    ) ||
    /\bSoftHSM\s+runs\s+like\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    )
  ) {
    return true;
  }
  // L-SOFTHSM-VOCAB-NEARMISS-10: turns into · proves to be · must/should be · essentially/counts as/qualifies as.
  if (
    /\bSoftHSM\s+turns\s+into\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    ) ||
    /\bSoftHSM\s+proves\s+to\s+be\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    ) ||
    /\bSoftHSM\s+(?:must|should)\s+be\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    ) ||
    /\bSoftHSM\s+is\s+essentially\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    ) ||
    /\bSoftHSM\s+(?:counts|qualifies)\s+as\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    )
  ) {
    return true;
  }
  // L-SOFTHSM-VOCAB-NEARMISS-11: stays · remains as · will/must/should act as · stays as.
  if (
    /\bSoftHSM\s+stays\s+(?:as\s+)?(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    ) ||
    /\bSoftHSM\s+remains\s+as\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    ) ||
    /\bSoftHSM\s+(?:will|must|should)\s+act\s+as\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    )
  ) {
    return true;
  }
  // L-SOFTHSM-VOCAB-NEARMISS-12: will remain/already stays/is sure to be/has become · will stay as/proves as/ends up as.
  if (
    /\bSoftHSM\s+(?:will\s+remain|already\s+stays|is\s+sure\s+to\s+be|has\s+become)\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    ) ||
    /\bSoftHSM\s+(?:will\s+stay\s+as|proves\s+as|ends\s+up\s+as)\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    )
  ) {
    return true;
  }
  // L-SOFTHSM-VOCAB-NEARMISS-13: shall remain/is bound to be · will prove as/comes out as/turns out as/finishes as.
  if (
    /\bSoftHSM\s+(?:shall\s+remain|is\s+bound\s+to\s+be)\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    ) ||
    /\bSoftHSM\s+(?:will\s+prove\s+as|comes\s+out\s+as|turns\s+out\s+as|finishes\s+as)\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    )
  ) {
    return true;
  }
  // L-SOFTHSM-VOCAB-NEARMISS-14: comes out/turns out/finishes as/shall stay/is destined to be (no required middle "as").
  if (
    /\bSoftHSM\s+(?:comes\s+out|turns\s+out|finishes\s+as|shall\s+stay|is\s+destined\s+to\s+be)\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i.test(
      note,
    )
  ) {
    return true;
  }
  // Positive physical HSM invent — claim-local negation only (L-SOFTHSM-PHYSICAL-HSM-WINDOW).
  if (
    /\b(?:physical HSM|hardware module)\s+(?:validated|ready)\b/i.test(note) &&
    !/\bnot\s+(?:a\s+)?(?:physical HSM|hardware module)\b/i.test(note)
  ) {
    return true;
  }
  return false;
}

export function assertSoftHsmHonesty(surface: SoftHsmHonestySurface): void {
  const keys = Object.keys(surface) as (keyof SoftHsmHonestySurface)[];
  // L-SOFTHSM-ASSERT-SOFT-OMIT: empty `{}` must not soft-pass invent locks.
  if (keys.length === 0) {
    throw new Error("SoftHSM honesty: empty surface soft-omits invent flags");
  }
  const notesOnly = keys.length === 1 && keys[0] === "notes";
  if (!notesOnly) {
    if (surface.hardwareBacked !== false) {
      throw new Error("SoftHSM honesty: hardwareBacked must be false");
    }
  } else if (surface.hardwareBacked === true) {
    throw new Error("SoftHSM honesty: hardwareBacked must be false");
  }
  if (surface.backendClass && surface.backendClass.includes("hardware")) {
    throw new Error("SoftHSM honesty: backendClass must not claim hardware");
  }
  if (surface.role !== undefined) {
    if (
      !(SOFTHSM_ALLOWED_ROLES as readonly string[]).includes(surface.role)
    ) {
      throw new Error(
        `SoftHSM honesty: role must be fixture or software-fixture, got ${surface.role}`,
      );
    }
  }
  if (surface.algorithms) {
    if (surface.algorithms["ML-KEM"] === "verified") {
      throw new Error("SoftHSM honesty: ML-KEM must not be verified on SoftHSM");
    }
    if (surface.algorithms["ML-DSA"] === "verified") {
      throw new Error("SoftHSM honesty: ML-DSA must not be verified on SoftHSM");
    }
  }
  // L-NOTES-ASSERT: each note alone — shared fixture note must not mask invent.
  for (const note of surface.notes ?? []) {
    if (noteClaimsSoftHsmHardwareInvent(note)) {
      throw new Error(
        `SoftHSM honesty: notes invent hardware validation: ${note}`,
      );
    }
  }
}

export function softHsmHonestyBanners(): string[] {
  return [
    SOFTHSM_SOFTWARE_FIXTURE_NOTE,
    "Vendor PKCS#11 / physical HSM / FIPS claims remain external evidence tracks.",
  ];
}
