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

export type SoftHsmHonestySurface = {
  hardwareBacked: boolean;
  backendClass?: string;
  provider?: string;
  role?: string;
  notes?: string[];
  algorithms?: Record<string, string>;
};

export function assertSoftHsmHonesty(surface: SoftHsmHonestySurface): void {
  if (surface.hardwareBacked !== false) {
    throw new Error("SoftHSM honesty: hardwareBacked must be false");
  }
  if (surface.backendClass && surface.backendClass.includes("hardware")) {
    throw new Error("SoftHSM honesty: backendClass must not claim hardware");
  }
  if (surface.role && surface.role !== "fixture" && surface.role !== "software-fixture") {
    // allow undefined; when set must be fixture-class
    if (!/fixture|software/i.test(surface.role)) {
      throw new Error(`SoftHSM honesty: role must be fixture-class, got ${surface.role}`);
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
  const notes = (surface.notes ?? []).join("\n");
  if (notes && /hardware[- ]backed|HARDWARE-VERIFIED|physical HSM validated/i.test(notes) && !/not hardware|≠|not a physical|not HARDWARE/i.test(notes)) {
    throw new Error("SoftHSM honesty: notes appear to claim hardware validation");
  }
}

export function softHsmHonestyBanners(): string[] {
  return [
    SOFTHSM_SOFTWARE_FIXTURE_NOTE,
    "Vendor PKCS#11 / physical HSM / FIPS claims remain external evidence tracks.",
  ];
}
