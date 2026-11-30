# Provider execution attestation

- Attestation ID: bef06ccb-acdc-47fd-a90f-9f13640ae87b
- Generated: 2026-11-30T08:51:37.255Z
- Generator role: test-runner
- Content SHA-256: `7efbf749d9f1cde5625d713605e120d9d47bf5dd762af2c545846024c4c1e2b9`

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
