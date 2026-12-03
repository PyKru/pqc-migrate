/**
 * CRI-PQM expanded validation suite — SoT after
 * CRI-TRANSFORM-01-B54 leaf extract (TX-P5-PQM twelfth reversible leaf).
 *
 * Extracted from `migration/validation/suite.ts` (compatibility re-export
 * retained at old path). Lab/interop suite report only — not a production
 * cutover grant or migrate authorization. Holds unchanged.
 */

import {
  createHybridKeyring,
  encryptHybrid,
  decryptHybrid,
  utf8Encode,
  utf8Decode,
} from "../../core/crypto";
import { roundTripProof } from "./validation";
import { buildCompatibilityMatrix } from "../../core/compatibility/matrix";
import { runCertificateInteropHarness } from "../../infrastructure/certificates/interop";
import { runPqcSelfTests } from "../../core/crypto/self-tests";
import type { MigrationPhase } from "../../core/policy-engine";

export interface ValidationSuiteReport {
  createdAt: string;
  passed: boolean;
  checks: Array<{ id: string; passed: boolean; detail: string }>;
}

/**
 * Expanded validation engine: crypto, compatibility, cert/TLS interop, continuity.
 */
export async function runValidationSuite(options?: {
  phase?: MigrationPhase;
}): Promise<ValidationSuiteReport> {
  const phase = options?.phase ?? "hybrid-dual";
  const checks: ValidationSuiteReport["checks"] = [];

  const keyring = createHybridKeyring();
  const proof = roundTripProof(keyring, phase);
  checks.push({
    id: "crypto-roundtrip",
    passed: proof.ok,
    detail: `phase=${phase}`,
  });

  const message = "validation-suite-continuity";
  const envelope = encryptHybrid({
    plaintext: utf8Encode(message),
    keyring,
    phase: "hybrid-dual",
    aad: "validation-suite",
  });
  const rsa = utf8Decode(decryptHybrid({ envelope, keyring, prefer: "rsa" }));
  const pq = utf8Decode(decryptHybrid({ envelope, keyring, prefer: "pq" }));
  checks.push({
    id: "legacy-path-recoverable",
    passed: rsa === message,
    detail: "RSA exclusive decrypt",
  });
  checks.push({
    id: "pq-path-recoverable",
    passed: pq === message,
    detail: "PQ exclusive decrypt",
  });

  const matrix = buildCompatibilityMatrix();
  const breakingPqOnly = matrix.filter(
    (c) => c.phase === "pq-only" && c.client === "rsa-only" && c.status === "breaking",
  );
  checks.push({
    id: "compatibility-matrix-rsa-break-flagged",
    passed: breakingPqOnly.length === 1,
    detail: "pq-only correctly marked breaking for rsa-only clients",
  });

  const self = runPqcSelfTests();
  checks.push({
    id: "pqc-self-tests",
    passed: self.passed,
    detail: `${self.results.filter((r) => r.passed).length}/${self.results.length} passed`,
  });

  const interop = await runCertificateInteropHarness();
  checks.push({
    id: "cert-tls-interop",
    passed: interop.summary.fail === 0,
    detail: `pass=${interop.summary.pass} skip=${interop.summary.skip}`,
  });

  return {
    createdAt: new Date().toISOString(),
    passed: checks.every((c) => c.passed),
    checks,
  };
}
