/**
 * CRI-PQM hybrid round-trip validation proof — SoT after
 * CRI-TRANSFORM-01-B50 leaf extract (TX-P5-PQM eighth reversible leaf).
 *
 * Extracted from `migration/validation/index.ts` (compatibility re-export
 * retained at old path). `roundTripProof` is a lab/interop proof only —
 * not a production cutover grant or migrate authorization. Holds unchanged.
 */

import {
  decryptHybrid,
  encryptHybrid,
  inspectEnvelopePaths,
  utf8Decode,
  utf8Encode,
  type HybridKeyring,
} from "../../core/crypto";
import type { MigrationPhase } from "../../core/policy-engine";

export function roundTripProof(
  keyring: HybridKeyring,
  phase: MigrationPhase,
  message = "migration-proof",
) {
  const envelope = encryptHybrid({
    plaintext: utf8Encode(message),
    keyring,
    phase,
    aad: "round-trip",
  });

  const recovered = utf8Decode(
    decryptHybrid({ envelope, keyring, prefer: "auto" }),
  );

  let rsaOnlyOk: boolean | null = null;
  let pqOnlyOk: boolean | null = null;
  const paths = inspectEnvelopePaths(envelope);

  if (paths.hasRsaPath) {
    try {
      rsaOnlyOk =
        utf8Decode(decryptHybrid({ envelope, keyring, prefer: "rsa" })) ===
        message;
    } catch {
      rsaOnlyOk = false;
    }
  }

  if (paths.hasPqPath) {
    try {
      pqOnlyOk =
        utf8Decode(decryptHybrid({ envelope, keyring, prefer: "pq" })) ===
        message;
    } catch {
      pqOnlyOk = false;
    }
  }

  return {
    ok: recovered === message,
    envelope,
    recovered,
    rsaOnlyOk,
    pqOnlyOk,
    paths,
  };
}
