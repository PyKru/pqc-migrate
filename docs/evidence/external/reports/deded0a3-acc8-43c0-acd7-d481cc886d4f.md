# External interoperability run deded0a3-acc8-43c0-acd7-d481cc886d4f

- Created: 2026-11-30T17:55:02.494Z
- Package: 0.1.0
- Commit: d14df37e4d07cf405b93dc99a1b1ca7240583839
- Platform: linux/x64 Node v22.23.4
- OpenSSL CLI: OpenSSL 3.0.13 30 Jan 2024 (Library: OpenSSL 3.0.13 30 Jan 2024)

## Summary

```json
{
  "passed": 15,
  "verificationFalse": 1,
  "inputRejected": 3,
  "unsupported": 4,
  "notDetected": 2,
  "requiresExternalInfrastructure": 0,
  "executionError": 0,
  "skipped": 0,
  "partiallyVerified": 0,
  "blockedMissingCapability": 0,
  "failed": 0
}
```

## OpenSSL OQS lifecycle (detection ≠ execution)

```json
{
  "lifecycle": "not_detected",
  "cliVersion": "OpenSSL 3.0.13 30 Jan 2024 (Library: OpenSSL 3.0.13 30 Jan 2024)",
  "providerName": null,
  "modulePath": null,
  "encapSupportedByCli": false,
  "executedThroughOpenSsl": false,
  "detail": "oqs-provider not detected — OpenSSL PQ execution soft-skipped (noble remains default)."
}
```

## Results

| ID | Outcome | Lifecycle | Classification |
|----|---------|-----------|----------------|
| alg-correctness-noble-ml-kem-768-roundtrip | passed | passed | algorithm-correctness |
| kem-ML-KEM-512-noble-mlkem-forward | passed | passed | implementation-interoperability |
| kem-ML-KEM-512-mlkem-noble-reverse | passed | passed | implementation-interoperability |
| kem-ML-KEM-768-noble-mlkem-forward | passed | passed | implementation-interoperability |
| kem-ML-KEM-768-mlkem-noble-reverse | passed | passed | implementation-interoperability |
| kem-ML-KEM-1024-noble-mlkem-forward | passed | passed | implementation-interoperability |
| kem-ML-KEM-1024-mlkem-noble-reverse | passed | passed | implementation-interoperability |
| sig-ML-DSA-44-noble-mldsa-forward | passed | passed | implementation-interoperability |
| sig-ML-DSA-44-mldsa-noble-reverse | passed | passed | implementation-interoperability |
| sig-ML-DSA-65-noble-mldsa-forward | passed | passed | implementation-interoperability |
| sig-ML-DSA-65-mldsa-noble-reverse | passed | passed | implementation-interoperability |
| sig-ML-DSA-87-noble-mldsa-forward | passed | passed | implementation-interoperability |
| sig-ML-DSA-87-mldsa-noble-reverse | passed | passed | implementation-interoperability |
| hybrid-combiner-vectors | passed | passed | protocol-hybrid-interoperability |
| hybrid-encrypt-prefer-modes | passed | passed | protocol-hybrid-interoperability |
| hybrid-cross-provider-not-claimed | unsupported | unsupported | protocol-hybrid-interoperability |
| hybrid-malformed-reject | input_rejected | passed | protocol-hybrid-interoperability |
| neg-truncated-ciphertext | input_rejected | passed | implementation-interoperability |
| neg-tampered-signature | verification_false | passed | implementation-interoperability |
| neg-unsupported-parameter-set | unsupported | unsupported | implementation-interoperability |
| neg-incorrect-algorithm-id | unsupported | unsupported | implementation-interoperability |
| neg-missing-oqs-module | not_detected | not_detected | provider-execution |
| neg-invalid-public-key-encoding | input_rejected | passed | implementation-interoperability |
| neg-provider-algorithm-mismatch | unsupported | unsupported | implementation-interoperability |
| openssl-oqs-execution-cell | not_detected | not_detected | provider-execution |

## Limitations

- This package provides locally reproducible cryptographic interoperability and execution evidence. It is not third-party certification, independent organizational attestation, or proof of FIPS 140-3 validation.
- The evidence demonstrates that the recorded tests were executed and independently re-verified within the documented environment. It does not establish certification, regulatory approval, or an external organization's endorsement.
- Shared secrets and private keys are never written to evidence artifacts.
- OpenSSL oqs-provider execution requires optional install + OpenSSL ≥ 3.4 + PQC_OPENSSL_PQ_EXEC=1.
- hsm-sealed and default openssl-provider PQ paths share noble lineage — not independent counterparts.

## Assurance boundary (do not weaken)

> This package provides locally reproducible cryptographic interoperability and execution evidence. It is not third-party certification, independent organizational attestation, or proof of FIPS 140-3 validation.

The evidence demonstrates that the recorded tests were executed and independently re-verified within the documented environment. It does not establish certification, regulatory approval, or an external organization's endorsement.

| Claim level | This run |
|-------------|----------|
| Internally tested | yes |
| Independently implemented counterparts exercised | yes (mlkem / mldsa-wasm when installed) |
| Externally interoperable (independent libs) | see passed kem/sig cells |
| Independently reproduced | requires second engineer using reproduction docs |
| Externally reviewed / attested | **no** — do not treat as attestation |
| Formally certified (FIPS 140 / CMVP) | **no** |
