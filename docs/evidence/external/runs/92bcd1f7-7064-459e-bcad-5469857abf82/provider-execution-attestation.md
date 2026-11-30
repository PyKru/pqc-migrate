# Provider execution attestation

- Attestation ID: 85506f3d-7f57-4333-9e34-297f61147449
- Generated: 2026-11-30T07:53:31.689Z
- Generator role: test-runner
- Content SHA-256: `99626a1f7d66db6361215344a51a3d36300b803101429ea4fe9913280c2d35a4`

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
