# Architecture

## Positioning

This repository is a **migration platform**: discovery, policy, compatibility, migration, and validation around standardized PQC — not a new cryptographic algorithm suite.

```
Existing enterprise infrastructure
  RSA · ECC · TLS · APIs · Certificates · Databases
                 │
                 ▼
     PQC Migration & Compatibility Layer
  Discovery · Policy · Negotiation · Migration · Validation
          ┌──────────┴──────────┐
          ▼                     ▼
   Legacy systems          PQC systems
   (continue where         (quantum-resistant
    still required)         standardized crypto)
```

## Module map

| Area | Role |
|------|------|
| `core/algorithm-registry` | Named algorithms, versions, use-cases |
| `core/providers` | Pluggable crypto backends (noble/Node first) |
| `core/crypto` | KEM, signatures, AEAD, hybrid envelopes |
| `core/compatibility` | RSA/ECC coexistence helpers |
| `core/policy-engine` | Phase gates, authorization, downgrade rules |
| `migration/discovery` | Read-only RSA/crypto inventory |
| `migration/assessment` | Transparent risk scoring |
| `migration/execution` | Staged re-wrap / migration jobs |
| `migration/validation` | Round-trip and path proofs |
| `cli` | `pqc-migrate` |
| Dashboard (`src/`) | Enterprise visibility (no private keys) |

## Hybrid envelope model

New ciphertexts may carry **both**:

1. An RSA-OAEP wrap of the data-encryption key (DEK) for legacy readers
2. An ML-KEM ciphertext + AEAD-wrapped DEK for PQ readers

Payload confidentiality uses AES-256-GCM. Either unwrap path recovers the same DEK during hybrid phases. PQ-only phases omit the RSA path after explicit authorization.

## Non-goals for v1

- Custom TLS record formats
- Automatic certificate invalidation
- Destructive key deletion without validated cutover
- Claiming FIPS module validation of the whole framework

## Testing notes

Unit tests live under `tests/unit/`. In addition to happy-path coverage, `negative-edge.test.ts` and `api-negative.test.ts` exercise tampered envelopes, wrong AAD/keyrings, unauthorized migration, policy downgrade denials, empty discovery roots, and API 400/403 paths. `prefer: "rsa" | "pq"` on decrypt is exclusive (no fallback); use `auto` for dual-path recovery.

## Phase 2–3 additions

- Certificate inventory: `infrastructure/certificates`
- TLS assessment: `infrastructure/tls`
- Encrypted-data / HNDL assessment + configurable weights + sequencing: `migration/`
- X25519+ML-KEM hybrid KEM, SLH-DSA evaluation, HSM/KMS adapters, policy downgrade controls: `core/`
- CLI: `certificates inspect`, `tls assess`, `data inspect`, `plan`, `phase3 evaluate`
- Dashboard: **Run Phase 2–3 report**
