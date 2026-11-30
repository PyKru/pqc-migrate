# Cross-provider interoperability report

- Report ID: e7ed175e-2eaa-44d4-8c50-e1b4e23d70d8
- Generated: 2026-11-30T07:54:28.626Z
- Generator role: test-runner
- Run ID: e97c4b5c-d659-4298-b190-d7e5e920bf11
- Package: 0.1.0
- Commit: 4cb5ef56fa181a22b0a4acd5871576c60538983b
- Content SHA-256: `915804a240f48c2f76a6edc5b6c74b8352d992795046e40dcfc7d1b36c73c049`

## Claims

```json
{
  "independentMlKemBothDirections": true,
  "independentMlDsaBothDirections": true,
  "failedCasesVisible": true,
  "skippedNotCountedAsPassed": true,
  "secretsExported": false,
  "independentHybridInteropClaimed": false
}
```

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

## Independent counterparts

- **mlkem-js** — mlkem 3.0.0 (Independent TypeScript ML-KEM (FIPS 203) — not a noble fork)
- **mldsa-wasm** — mldsa-wasm 0.0.4 (Independent WASM ML-DSA (FIPS 204) via mldsa-native — not a noble fork)
- **oqs-openssl-provider** — oqs-provider + liboqs  (Open Quantum Safe C implementations via OpenSSL provider)

Same-lineage (not independent claims): noble-post-quantum, hsm-sealed, openssl-provider

## Cases

| ID | Outcome | Direction | Providers |
|----|---------|-----------|-----------|
| alg-correctness-noble-ml-kem-768-roundtrip | passed | self | noble-post-quantum→noble-post-quantum |
| kem-ML-KEM-512-noble-mlkem-forward | passed | forward | noble-post-quantum→mlkem-js |
| kem-ML-KEM-512-mlkem-noble-reverse | passed | reverse | mlkem-js→noble-post-quantum |
| kem-ML-KEM-768-noble-mlkem-forward | passed | forward | noble-post-quantum→mlkem-js |
| kem-ML-KEM-768-mlkem-noble-reverse | passed | reverse | mlkem-js→noble-post-quantum |
| kem-ML-KEM-1024-noble-mlkem-forward | passed | forward | noble-post-quantum→mlkem-js |
| kem-ML-KEM-1024-mlkem-noble-reverse | passed | reverse | mlkem-js→noble-post-quantum |
| sig-ML-DSA-44-noble-mldsa-forward | passed | forward | noble-post-quantum→mldsa-wasm |
| sig-ML-DSA-44-mldsa-noble-reverse | passed | reverse | mldsa-wasm→noble-post-quantum |
| sig-ML-DSA-65-noble-mldsa-forward | passed | forward | noble-post-quantum→mldsa-wasm |
| sig-ML-DSA-65-mldsa-noble-reverse | passed | reverse | mldsa-wasm→noble-post-quantum |
| sig-ML-DSA-87-noble-mldsa-forward | passed | forward | noble-post-quantum→mldsa-wasm |
| sig-ML-DSA-87-mldsa-noble-reverse | passed | reverse | mldsa-wasm→noble-post-quantum |
| hybrid-combiner-vectors | passed | self | noble-post-quantum→noble-post-quantum |
| hybrid-encrypt-prefer-modes | passed | self | noble-post-quantum→noble-post-quantum |
| hybrid-cross-provider-not-claimed | unsupported | self | noble-post-quantum→mlkem-js |
| hybrid-malformed-reject | input_rejected | negative | noble-post-quantum→noble-post-quantum |
| neg-truncated-ciphertext | input_rejected | negative | noble-post-quantum→noble-post-quantum |
| neg-tampered-signature | verification_false | negative | noble-post-quantum→noble-post-quantum |
| neg-unsupported-parameter-set | unsupported | negative | noble-post-quantum→mlkem-js |
| neg-incorrect-algorithm-id | unsupported | negative | noble-post-quantum→mlkem-js |
| neg-missing-oqs-module | not_detected | negative | oqs-openssl-provider→noble-post-quantum |
| neg-invalid-public-key-encoding | input_rejected | negative | noble-post-quantum→mlkem-js |
| neg-provider-algorithm-mismatch | unsupported | negative | noble-post-quantum→mldsa-wasm |
| openssl-oqs-execution-cell | not_detected | forward | oqs-openssl-provider→noble-post-quantum |
