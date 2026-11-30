# Provider execution attestation

- Attestation ID: 19c8d98e-7d27-4796-ba81-4eb8285866ad
- Generated: 2026-11-30T07:54:28.626Z
- Generator role: test-runner
- Content SHA-256: `7550bbbe63c67d988e2f15c0a8d4cccb6750b1cf5aa18f534974a9b8b0f25a72`

## Active default backend

```json
{
  "id": "noble-post-quantum",
  "fips1403ModuleValidated": false,
  "oqsDetectionChangesDispatch": false
}
```

## OpenSSL OQS (detection ≠ execution)

```json
{
  "lifecycle": "not_detected",
  "executedThroughOpenSsl": false,
  "cliVersion": "OpenSSL 3.0.13 30 Jan 2024 (Library: OpenSSL 3.0.13 30 Jan 2024)",
  "providerName": null,
  "modulePath": null,
  "encapSupportedByCli": false,
  "optInRequired": true,
  "optInEnvVar": "PQC_OPENSSL_PQ_EXEC",
  "detail": "oqs-provider not detected — OpenSSL PQ execution soft-skipped (noble remains default).",
  "notes": [
    "OpenSSL OpenSSL 3.0.13 30 Jan 2024 (Library: OpenSSL 3.0.13 30 Jan 2024) lacks reliable pkeyutl -encap (need ≥3.4) — execution remains skipped.",
    "No OQS/OpenSSL PQ provider detected — optional noble↔OpenSSL-PQ interop cell soft-skips."
  ]
}
```

## Invariants

```json
{
  "detectionIsNotExecution": true,
  "detectedNeverImpliesPassed": true,
  "defaultDispatchRemainsNoble": true
}
```
