import { getProvider } from "../providers";
import { buildHybridCombinerVectors, verifyHybridCombinerVector } from "./hybrid-vectors";

export interface KatCase {
  id: string;
  standard: string;
  passed: boolean;
  detail: string;
}

/**
 * Known-answer / interoperability style tests.
 * Full NIST CAVP vector packs are operator-supplied for validated modules;
 * this suite locks algorithm round-trips and hybrid combiner KATs in CI.
 */
export function runOfficialStyleKats(): {
  passed: boolean;
  cases: KatCase[];
} {
  const cases: KatCase[] = [];
  const provider = getProvider();

  // Cross-parameter encapsulate/decapsulate smoke (interoperability within impl)
  for (const kemId of ["ML-KEM-768"] as const) {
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

  for (const sigId of ["ML-DSA-65"] as const) {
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

  for (const v of buildHybridCombinerVectors()) {
    cases.push({
      id: `hybrid-combiner-${v.id}`,
      standard: "SP 800-56C / IETF hybrid-KEM spirit",
      passed: verifyHybridCombinerVector(v),
      detail: "HKDF combiner fixed vector",
    });
  }

  return { passed: cases.every((c) => c.passed), cases };
}
