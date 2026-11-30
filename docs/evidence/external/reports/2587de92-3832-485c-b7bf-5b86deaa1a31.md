# External interoperability run 2587de92-3832-485c-b7bf-5b86deaa1a31

- Created: 2026-11-30T07:01:05.178Z
- Package: 0.1.0
- Commit: 9350e31eb880f4a1f56f36e682fc223f483a8ffc
- Platform: linux/x64 Node v22.23.4
- OpenSSL CLI: OpenSSL 3.0.13 30 Jan 2024 (Library: OpenSSL 3.0.13 30 Jan 2024)

## Summary

```json
{
  "passed": 19,
  "failed": 0,
  "skipped": 0,
  "unsupported": 2,
  "partiallyVerified": 0,
  "requiresExternalInfrastructure": 2,
  "blockedMissingCapability": 0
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
| hybrid-malformed-reject | passed | passed | protocol-hybrid-interoperability |
| neg-truncated-ciphertext | passed | passed | implementation-interoperability |
| neg-tampered-signature | passed | passed | implementation-interoperability |
| neg-unsupported-parameter-set | unsupported | unsupported | implementation-interoperability |
| neg-incorrect-algorithm-id | unsupported | unsupported | implementation-interoperability |
| neg-missing-oqs-module | requires_external_infrastructure | not_detected | provider-execution |
| neg-invalid-public-key-encoding | passed | passed | implementation-interoperability |
| openssl-oqs-execution-cell | requires_external_infrastructure | not_detected | provider-execution |

## Limitations

- Shared secrets and private keys are never written to evidence artifacts.
- OpenSSL oqs-provider execution requires optional install + OpenSSL ≥ 3.4 + PQC_OPENSSL_PQ_EXEC=1.
- hsm-sealed and default openssl-provider PQ paths share noble lineage — not independent counterparts.
- Passing interop does not by itself prove complete FIPS standards conformance or FIPS 140-3 validation.
- This package is locally generated evidence — not an external attestation.

## Assurance boundary

| Claim level | This run |
|-------------|----------|
| Internally tested | yes |
| Independently implemented counterparts exercised | yes (mlkem / mldsa-wasm when installed) |
| Externally interoperable (independent libs) | see passed kem/sig cells |
| Independently reproduced | requires second engineer using reproduction docs |
| Externally reviewed / attested | **no** — do not treat as attestation |
| Formally certified (FIPS 140 / CMVP) | **no** |
