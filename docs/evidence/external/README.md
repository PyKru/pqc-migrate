# External interoperability evidence

**Package version:** `0.1.0`  
**Purpose:** Independently reproducible cryptographic interoperability evidence — not FIPS 140 / CMVP certification.

This directory separates:

| Kind | Location |
|------|----------|
| Structured security REVIEW attestation | [`REVIEW.md`](./REVIEW.md) |
| Provider inventory (machine-readable) | [`provider-inventory.json`](./provider-inventory.json) |
| Compatibility matrix | [`compatibility-matrix.json`](./compatibility-matrix.json) |
| Evidence schema | [`schema/`](./schema/) |
| Run manifests + artifacts | [`runs/`](./runs/) |
| Human-readable reports | [`reports/`](./reports/) |
| Verification notes | [`verification/`](./verification/) |

## Commands

```bash
# Generate a run (mlkem + mldsa-wasm counterparts; OpenSSL OQS soft-skips if absent)
npm run interop:external

# Verify a manifest's artifact hashes + summary consistency
npm run interop:external:verify -- docs/evidence/external/runs/latest-manifest.json
```

Optional OpenSSL oqs-provider **execution** (never default):

```bash
# Requires: oqs-provider loaded, OpenSSL ≥ 3.4 (pkeyutl -encap), and opt-in
export PQC_OPENSSL_PQ_EXEC=1
export OPENSSL_MODULES=/path/to/ossl-modules   # if needed
npm run interop:external
```

## Assurance vocabulary

| Status | Meaning |
|--------|---------|
| Internally tested | Repository self-tests / KATs |
| Independently implemented | Distinct library lineage (e.g. `mlkem`, `mldsa-wasm`, liboqs) |
| Externally interoperable | Cross-provider encap/sign succeeded |
| Independently reproduced | Second engineer re-ran with documented commands |
| Externally reviewed | Attestation under REVIEW.md (process review ≠ crypto lab) |
| Formally certified | **Not claimed** |

## Secrets policy

Evidence must never contain private keys, shared secrets, or credentials. The generator refuses to write matching patterns; shared-secret comparisons stay in-process only.

## Reproduction (independent engineer)

1. Checkout the commit recorded in `manifest.commitSha`.
2. `npm ci`
3. `npm run interop:external`
4. `npm run interop:external:verify -- docs/evidence/external/runs/latest-manifest.json`
5. Confirm `summary` and `opensslOqs.lifecycle` match expectations for your host (OQS often `not_detected`).
