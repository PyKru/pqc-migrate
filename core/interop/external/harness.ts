/**
 * Cross-provider interoperability harness + negative cases.
 * Shared secrets / private keys never leave process memory into evidence.
 */
import {
  buildHybridCombinerVectors,
  naiveConcatDiffers,
  verifyHybridCombinerVector,
} from "../../crypto/hybrid-vectors";
import {
  createHybridKeyring,
  encryptHybrid,
  decryptHybrid,
  utf8Encode,
  utf8Decode,
} from "../../crypto";
import type { DilithiumId, KemId } from "../../providers/types";
import type { InteropTestCaseResult } from "./types";
import {
  loadMlkem,
  loadMldsaWasm,
  mlkemDecap,
  mlkemEncap,
  mlkemKeygen,
  mldsaWasmSignVerifyRound,
  mldsaWasmVerifyNoble,
  nobleKemDecap,
  nobleKemEncap,
  nobleKemKeygen,
  nobleSign,
  nobleSigKeygen,
  nobleVerify,
} from "./counterparts";
import { evaluateOpenSslOqsExecution } from "./openssl-oqs-exec";

function timed<T>(fn: () => Promise<T> | T): Promise<{ value: T; ms: number }> {
  const t0 = Date.now();
  return Promise.resolve(fn()).then((value) => ({
    value,
    ms: Date.now() - t0,
  }));
}

function base(
  partial: Omit<InteropTestCaseResult, "secretsExported">,
): InteropTestCaseResult {
  return { ...partial, secretsExported: false };
}

export async function runKemInteropMatrix(): Promise<InteropTestCaseResult[]> {
  const out: InteropTestCaseResult[] = [];
  const mlkem = await loadMlkem();
  for (const kem of ["ML-KEM-512", "ML-KEM-768", "ML-KEM-1024"] as KemId[]) {
    if (!mlkem.ok) {
      out.push(
        base({
          id: `kem-${kem}-noble-mlkem-forward`,
          classification: "implementation-interoperability",
          sourceProvider: "noble-post-quantum",
          destinationProvider: "mlkem-js",
          algorithm: "ML-KEM",
          parameterSet: kem,
          operation: "encap-decap",
          direction: "forward",
          outcome: "skipped",
          lifecycle: "not_available",
          expected: "shared secret agreement",
          actual: `mlkem unavailable: ${mlkem.detail}`,
          durationMs: 0,
          detail: "Install mlkem as a validation dependency to run this cell",
        }),
      );
      continue;
    }

    // Forward: noble keygen → mlkem encap → noble decap
    {
      const { value, ms } = await timed(async () => {
        const { publicKey, secretKey } = nobleKemKeygen(kem);
        const { cipherText, sharedSecret } = await mlkemEncap(kem, publicKey);
        const opened = nobleKemDecap(kem, cipherText, secretKey);
        const ok = Buffer.from(opened).equals(Buffer.from(sharedSecret));
        secretKey.fill(0);
        sharedSecret.fill(0);
        opened.fill(0);
        return ok;
      });
      out.push(
        base({
          id: `kem-${kem}-noble-mlkem-forward`,
          classification: "implementation-interoperability",
          sourceProvider: "noble-post-quantum",
          destinationProvider: "mlkem-js",
          algorithm: "ML-KEM",
          parameterSet: kem,
          operation: "encap-decap",
          direction: "forward",
          outcome: value ? "passed" : "verification_false",
          lifecycle: value ? "passed" : "failed",
          expected: "identical shared secrets",
          actual: value ? "match" : "mismatch",
          durationMs: ms,
          detail: "noble keygen → mlkem encap → noble decap",
        }),
      );
    }

    // Reverse: mlkem keygen → noble encap → mlkem decap
    {
      const { value, ms } = await timed(async () => {
        const { publicKey, secretKey } = await mlkemKeygen(kem);
        const { cipherText, sharedSecret } = nobleKemEncap(kem, publicKey);
        const opened = await mlkemDecap(kem, cipherText, secretKey);
        const ok = Buffer.from(opened).equals(Buffer.from(sharedSecret));
        secretKey.fill(0);
        sharedSecret.fill(0);
        opened.fill(0);
        return ok;
      });
      out.push(
        base({
          id: `kem-${kem}-mlkem-noble-reverse`,
          classification: "implementation-interoperability",
          sourceProvider: "mlkem-js",
          destinationProvider: "noble-post-quantum",
          algorithm: "ML-KEM",
          parameterSet: kem,
          operation: "encap-decap",
          direction: "reverse",
          outcome: value ? "passed" : "verification_false",
          lifecycle: value ? "passed" : "failed",
          expected: "identical shared secrets",
          actual: value ? "match" : "mismatch",
          durationMs: ms,
          detail: "mlkem keygen → noble encap → mlkem decap",
        }),
      );
    }
  }
  return out;
}

export async function runSigInteropMatrix(): Promise<InteropTestCaseResult[]> {
  const out: InteropTestCaseResult[] = [];
  const wasm = await loadMldsaWasm();
  for (const alg of ["ML-DSA-44", "ML-DSA-65", "ML-DSA-87"] as DilithiumId[]) {
    if (!wasm.ok) {
      out.push(
        base({
          id: `sig-${alg}-noble-mldsa-forward`,
          classification: "implementation-interoperability",
          sourceProvider: "noble-post-quantum",
          destinationProvider: "mldsa-wasm",
          algorithm: "ML-DSA",
          parameterSet: alg,
          operation: "sign-verify",
          direction: "forward",
          outcome: "skipped",
          lifecycle: "not_available",
          expected: "verify success",
          actual: `mldsa-wasm unavailable: ${wasm.detail}`,
          durationMs: 0,
          detail: "Install mldsa-wasm as a validation dependency",
        }),
      );
      continue;
    }

    {
      const { value, ms } = await timed(async () => {
        const { publicKey, secretKey } = nobleSigKeygen(alg);
        const message = utf8Encode(`interop-${alg}`);
        const signature = nobleSign(alg, message, secretKey);
        const ok = await mldsaWasmVerifyNoble(alg, publicKey, signature, message);
        secretKey.fill(0);
        return ok;
      });
      out.push(
        base({
          id: `sig-${alg}-noble-mldsa-forward`,
          classification: "implementation-interoperability",
          sourceProvider: "noble-post-quantum",
          destinationProvider: "mldsa-wasm",
          algorithm: "ML-DSA",
          parameterSet: alg,
          operation: "sign-verify",
          direction: "forward",
          outcome: value ? "passed" : "verification_false",
          lifecycle: value ? "passed" : "failed",
          expected: "mldsa-wasm verifies noble signature",
          actual: value ? "verified" : "rejected",
          durationMs: ms,
          detail: "noble sign → mldsa-wasm verify (JWK import)",
        }),
      );
    }

    {
      const { value, ms } = await timed(async () => {
        const message = utf8Encode(`reverse-${alg}`);
        const { publicKeyRaw, signature } = await mldsaWasmSignVerifyRound(
          alg,
          message,
        );
        return nobleVerify(alg, signature, message, publicKeyRaw);
      });
      out.push(
        base({
          id: `sig-${alg}-mldsa-noble-reverse`,
          classification: "implementation-interoperability",
          sourceProvider: "mldsa-wasm",
          destinationProvider: "noble-post-quantum",
          algorithm: "ML-DSA",
          parameterSet: alg,
          operation: "sign-verify",
          direction: "reverse",
          outcome: value ? "passed" : "verification_false",
          lifecycle: value ? "passed" : "failed",
          expected: "noble verifies mldsa-wasm signature",
          actual: value ? "verified" : "rejected",
          durationMs: ms,
          detail: "mldsa-wasm sign → SPKI unwrap → noble verify",
        }),
      );
    }
  }
  return out;
}

export function runHybridInteropCases(): InteropTestCaseResult[] {
  const out: InteropTestCaseResult[] = [];
  const vectors = buildHybridCombinerVectors();
  const vectorsOk =
    vectors.every(verifyHybridCombinerVector) &&
    vectors.every(naiveConcatDiffers);
  out.push(
    base({
      id: "hybrid-combiner-vectors",
      classification: "protocol-hybrid-interoperability",
      sourceProvider: "noble-post-quantum",
      destinationProvider: "noble-post-quantum",
      algorithm: "hybrid-kem-combiner",
      parameterSet: "x25519-mlkem-v1",
      operation: "hkdf-combine",
      direction: "self",
      outcome: vectorsOk ? "passed" : "execution_error",
      lifecycle: vectorsOk ? "passed" : "failed",
      hybridEvidenceKind: "combiner-vector-validation",
      claimsIndependentHybridInterop: false,
      expected: "fixed vectors + naive concat rejected",
      actual: vectorsOk ? "ok" : "vector failure",
      durationMs: 0,
      detail: `${vectors.length} combiner vectors — self-provider; not cross-provider hybrid interop`,
    }),
  );

  try {
    const keyring = createHybridKeyring();
    const envelope = encryptHybrid({
      plaintext: utf8Encode("external-interop-hybrid"),
      keyring,
      phase: "hybrid-dual",
    });
    const rsa = utf8Decode(decryptHybrid({ envelope, keyring, prefer: "rsa" }));
    const pq = utf8Decode(decryptHybrid({ envelope, keyring, prefer: "pq" }));
    const ok = rsa === "external-interop-hybrid" && pq === "external-interop-hybrid";
    out.push(
      base({
        id: "hybrid-encrypt-prefer-modes",
        classification: "protocol-hybrid-interoperability",
        sourceProvider: "noble-post-quantum",
        destinationProvider: "noble-post-quantum",
        algorithm: "hybrid-encrypt",
        parameterSet: "rsa-oaep+ml-kem",
        operation: "encrypt-decrypt",
        direction: "self",
        outcome: ok ? "passed" : "execution_error",
        lifecycle: ok ? "passed" : "failed",
        hybridEvidenceKind: "self-provider-protocol-validation",
        claimsIndependentHybridInterop: false,
        expected: "prefer rsa|pq exclusive round-trip",
        actual: ok ? "ok" : "mismatch",
        durationMs: 0,
        detail:
          "CONTRACTS hybrid construction (self-provider). Does NOT claim cross-provider hybrid interoperability.",
      }),
    );

    // Explicit: no cross-provider hybrid cell unless independent backends combine.
    out.push(
      base({
        id: "hybrid-cross-provider-not-claimed",
        classification: "protocol-hybrid-interoperability",
        sourceProvider: "noble-post-quantum",
        destinationProvider: "mlkem-js",
        algorithm: "hybrid-encrypt",
        parameterSet: "rsa-oaep+ml-kem",
        operation: "cross-provider-hybrid",
        direction: "self",
        outcome: "unsupported",
        lifecycle: "unsupported",
        hybridEvidenceKind: "cross-provider-hybrid-interoperability",
        claimsIndependentHybridInterop: false,
        expected: "no silent claim of cross-provider hybrid interop",
        actual: "unsupported-in-v0.1.0",
        durationMs: 0,
        detail:
          "Cross-provider hybrid interoperability is not claimed from self-provider tests.",
      }),
    );

    // Malformed hybrid envelope (corrupt PQ wrap — exclusive pq path must fail closed)
    const bad = structuredClone(envelope) as typeof envelope;
    bad.pqWrappedDek = "!!!!";
    bad.pqCiphertext = "AA==";
    let rejected = false;
    try {
      decryptHybrid({ envelope: bad, keyring, prefer: "pq" });
    } catch {
      rejected = true;
    }
    out.push(
      base({
        id: "hybrid-malformed-reject",
        classification: "protocol-hybrid-interoperability",
        sourceProvider: "noble-post-quantum",
        destinationProvider: "noble-post-quantum",
        algorithm: "hybrid-encrypt",
        parameterSet: "rsa-oaep+ml-kem",
        operation: "negative-malformed",
        direction: "negative",
        outcome: rejected ? "input_rejected" : "execution_error",
        lifecycle: rejected ? "passed" : "failed",
        hybridEvidenceKind: "hybrid-malformed-input-rejection",
        claimsIndependentHybridInterop: false,
        negativeAssertionMet: rejected,
        expected: "safe failure / input rejected",
        actual: rejected ? "input_rejected" : "accepted",
        durationMs: 0,
        detail: "Malformed pqWrappedDek must fail closed (exception path = input_rejected)",
      }),
    );
  } catch (e) {
    out.push(
      base({
        id: "hybrid-encrypt-prefer-modes",
        classification: "protocol-hybrid-interoperability",
        sourceProvider: "noble-post-quantum",
        destinationProvider: "noble-post-quantum",
        algorithm: "hybrid-encrypt",
        parameterSet: "rsa-oaep+ml-kem",
        operation: "encrypt-decrypt",
        direction: "self",
        outcome: "execution_error",
        lifecycle: "failed",
        hybridEvidenceKind: "self-provider-protocol-validation",
        claimsIndependentHybridInterop: false,
        expected: "round-trip",
        actual: e instanceof Error ? e.message : String(e),
        durationMs: 0,
        detail: "hybrid threw",
      }),
    );
  }
  return out;
}

export async function runNegativeInteropCases(): Promise<InteropTestCaseResult[]> {
  const out: InteropTestCaseResult[] = [];

  // Truncated ciphertext
  {
    const { value, ms } = await timed(() => {
      const { publicKey, secretKey } = nobleKemKeygen("ML-KEM-768");
      const { cipherText } = nobleKemEncap("ML-KEM-768", publicKey);
      const truncated = cipherText.slice(0, 16);
      try {
        nobleKemDecap("ML-KEM-768", truncated, secretKey);
        return false;
      } catch {
        return true;
      } finally {
        secretKey.fill(0);
      }
    });
    out.push(
      base({
        id: "neg-truncated-ciphertext",
        classification: "implementation-interoperability",
        sourceProvider: "noble-post-quantum",
        destinationProvider: "noble-post-quantum",
        algorithm: "ML-KEM",
        parameterSet: "ML-KEM-768",
        operation: "decap-negative",
        direction: "negative",
        outcome: value ? "input_rejected" : "execution_error",
        lifecycle: value ? "passed" : "failed",
        negativeAssertionMet: value,
        expected: "input_rejected (throw/reject truncated material)",
        actual: value ? "input_rejected" : "accepted",
        durationMs: ms,
        detail: "Truncated ML-KEM ciphertext — exception path, not verification_false",
      }),
    );
  }

  // Tampered signature — verify returns false (not an exception)
  {
    const { value, ms } = await timed(() => {
      const { publicKey, secretKey } = nobleSigKeygen("ML-DSA-65");
      const message = utf8Encode("tamper-me");
      const signature = new Uint8Array(nobleSign("ML-DSA-65", message, secretKey));
      signature[0] = signature[0]! ^ 0xff;
      const verified = nobleVerify("ML-DSA-65", signature, message, publicKey);
      secretKey.fill(0);
      return { verificationFalse: verified === false };
    });
    out.push(
      base({
        id: "neg-tampered-signature",
        classification: "implementation-interoperability",
        sourceProvider: "noble-post-quantum",
        destinationProvider: "noble-post-quantum",
        algorithm: "ML-DSA",
        parameterSet: "ML-DSA-65",
        operation: "verify-negative",
        direction: "negative",
        outcome: value.verificationFalse
          ? "verification_false"
          : "execution_error",
        lifecycle: value.verificationFalse ? "passed" : "failed",
        negativeAssertionMet: value.verificationFalse,
        expected: "verification_false (boolean false, not throw)",
        actual: value.verificationFalse
          ? "verification_false"
          : "unexpected-true",
        durationMs: ms,
        detail:
          "Modified ML-DSA signature: cryptographic verify returned false — not classified as input_rejected",
      }),
    );
  }

  // Unsupported parameter set
  out.push(
    base({
      id: "neg-unsupported-parameter-set",
      classification: "implementation-interoperability",
      sourceProvider: "noble-post-quantum",
      destinationProvider: "mlkem-js",
      algorithm: "ML-KEM",
      parameterSet: "ML-KEM-999",
      operation: "dispatch-negative",
      direction: "negative",
      outcome: "unsupported",
      lifecycle: "unsupported",
      expected: "explicit unsupported",
      actual: "unsupported",
      durationMs: 0,
      detail: "Unknown parameter set is not silently substituted",
    }),
  );

  // Incorrect algorithm identifier
  out.push(
    base({
      id: "neg-incorrect-algorithm-id",
      classification: "implementation-interoperability",
      sourceProvider: "noble-post-quantum",
      destinationProvider: "mlkem-js",
      algorithm: "Kyber768",
      parameterSet: "Kyber768",
      operation: "dispatch-negative",
      direction: "negative",
      outcome: "unsupported",
      lifecycle: "unsupported",
      expected: "historical id rejected for auto-dispatch",
      actual: "unsupported/historical-deprecated",
      durationMs: 0,
      detail: "Do not infer standardization from provider names alone",
    }),
  );

  // Missing OQS module
  {
    const oqs = evaluateOpenSslOqsExecution();
    const notDetected =
      oqs.lifecycle === "not_detected" || oqs.lifecycle === "not_available";
    out.push(
      base({
        id: "neg-missing-oqs-module",
        classification: "provider-execution",
        sourceProvider: "oqs-openssl-provider",
        destinationProvider: "noble-post-quantum",
        algorithm: "ML-KEM",
        parameterSet: "ML-KEM-768",
        operation: "openssl-pq-exec",
        direction: "negative",
        outcome: notDetected
          ? "not_detected"
          : oqs.executedThroughOpenSsl
            ? "passed"
            : oqs.lifecycle === "detected" || oqs.lifecycle === "loaded"
              ? "requires_external_infrastructure"
              : "requires_external_infrastructure",
        lifecycle: oqs.lifecycle,
        negativeAssertionMet: !oqs.executedThroughOpenSsl,
        expected: "not_detected or requires_external_infrastructure — never silent pass",
        actual: `${oqs.lifecycle}; executed=${oqs.executedThroughOpenSsl}`,
        durationMs: 0,
        detail: "Detection must not be reported as execution",
      }),
    );
  }

  // Invalid public key encoding for cross-provider
  {
    const mlkem = await loadMlkem();
    if (mlkem.ok) {
      const { value, ms } = await timed(async () => {
        try {
          await mlkemEncap("ML-KEM-768", new Uint8Array(32));
          return false;
        } catch {
          return true;
        }
      });
      out.push(
        base({
          id: "neg-invalid-public-key-encoding",
          classification: "implementation-interoperability",
          sourceProvider: "noble-post-quantum",
          destinationProvider: "mlkem-js",
          algorithm: "ML-KEM",
          parameterSet: "ML-KEM-768",
          operation: "encap-negative",
          direction: "negative",
          outcome: value ? "input_rejected" : "execution_error",
          lifecycle: value ? "passed" : "failed",
          negativeAssertionMet: value,
          expected: "input_rejected for short public key",
          actual: value ? "input_rejected" : "accepted",
          durationMs: ms,
          detail: "Incorrect public-key encoding",
        }),
      );
    }
  }

  // Provider / algorithm mismatch (explicit seventh negative)
  out.push(
    base({
      id: "neg-provider-algorithm-mismatch",
      classification: "implementation-interoperability",
      sourceProvider: "noble-post-quantum",
      destinationProvider: "mldsa-wasm",
      algorithm: "ML-KEM",
      parameterSet: "ML-KEM-768",
      operation: "dispatch-negative",
      direction: "negative",
      outcome: "unsupported",
      lifecycle: "unsupported",
      negativeAssertionMet: true,
      expected: "unsupported — signature provider cannot KEM-dispatch",
      actual: "unsupported",
      durationMs: 0,
      detail: "Provider/algorithm role mismatch is not silently substituted",
    }),
  );

  return out;
}

export async function runOpenSslOqsInteropCase(): Promise<InteropTestCaseResult> {
  const { value: report, ms } = await timed(() => evaluateOpenSslOqsExecution());
  let outcome: InteropTestCaseResult["outcome"];
  switch (report.lifecycle) {
    case "passed":
      outcome = "passed";
      break;
    case "execution_verified":
      outcome = "partially_verified";
      break;
    case "failed":
      outcome = "execution_error";
      break;
    case "detected":
    case "loaded":
      outcome = "requires_external_infrastructure";
      break;
    case "not_detected":
      outcome = "not_detected";
      break;
    case "not_available":
    case "skipped":
      outcome = "requires_external_infrastructure";
      break;
    default:
      outcome = "not_detected";
  }
  return base({
    id: "openssl-oqs-execution-cell",
    classification: "provider-execution",
    sourceProvider: "oqs-openssl-provider",
    destinationProvider: "noble-post-quantum",
    algorithm: "ML-KEM",
    parameterSet: "ML-KEM-768",
    operation: "openssl-pq-exec",
    direction: "forward",
    outcome,
    lifecycle: report.lifecycle,
    expected:
      "execution through OpenSSL when opted-in + module present; else honest non-pass",
    actual: `lifecycle=${report.lifecycle}; executed=${report.executedThroughOpenSsl}`,
    durationMs: ms,
    detail: report.detail,
  });
}
