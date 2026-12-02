import { getProvider } from "../providers";
import type { DilithiumId, KemId } from "../providers/types";
import {
  assertKatFixtureFloors,
  verifyLockedHybridCombinerFixtures,
  verifyMlDsaDeterministicFixtures,
  verifyMlKemDeterministicFixtures,
  type KatFixtureCase,
} from "./kat-fixtures";

export interface KatCase {
  id: string;
  standard: string;
  passed: boolean;
  detail: string;
}

const KEM_PARAMS: KemId[] = ["ML-KEM-512", "ML-KEM-768", "ML-KEM-1024"];
const SIG_PARAMS: DilithiumId[] = ["ML-DSA-44", "ML-DSA-65", "ML-DSA-87"];

/**
 * Known-answer / interoperability style tests.
 * Full NIST CAVP vector packs are operator-supplied for validated modules;
 * this suite locks algorithm round-trips and hybrid combiner KATs in CI.
 *
 * Locked fixtures live under `gates/pqc-correctness/fixtures/` (L-PQC-VECTORS).
 * KATs ≠ FIPS 140-3 validation.
 */
export function runOfficialStyleKats(): {
  passed: boolean;
  cases: KatCase[];
} {
  const cases: KatCase[] = [];
  const provider = getProvider();

  for (const kemId of KEM_PARAMS) {
    const a = provider.kem(kemId).keygen();
    const b = provider.kem(kemId);
    const { cipherText, sharedSecret } = b.encapsulate(a.publicKey);
    const opened = provider.kem(kemId).decapsulate(cipherText, a.secretKey);
    cases.push({
      id: `FIPS-203-${kemId}-interop`,
      standard: "FIPS 203",
      passed: Buffer.from(sharedSecret).equals(Buffer.from(opened)),
      detail: "encapsulate/decapsulate agreement",
    });
  }

  for (const sigId of SIG_PARAMS) {
    const kp = provider.signature(sigId).keygen();
    const msg = new TextEncoder().encode("kat-message");
    const sig = provider.signature(sigId).sign(msg, kp.secretKey);
    const ok = provider.signature(sigId).verify(sig, msg, kp.publicKey);
    cases.push({
      id: `FIPS-204-${sigId}-interop`,
      standard: "FIPS 204",
      passed: ok,
      detail: "sign/verify agreement",
    });
  }

  const locked: KatFixtureCase[] = [
    ...verifyMlKemDeterministicFixtures(),
    ...verifyMlDsaDeterministicFixtures(),
    ...verifyLockedHybridCombinerFixtures(),
  ];
  cases.push(...locked);

  const floors = assertKatFixtureFloors(locked);
  cases.push({
    id: "kat-fixture-floors",
    standard: "L-PQC-01 gate floor",
    passed: floors.passed,
    detail: floors.detail,
  });

  return { passed: cases.every((c) => c.passed), cases };
}
