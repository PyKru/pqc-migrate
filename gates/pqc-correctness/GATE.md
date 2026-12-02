# Gate: PQC correctness & cryptographic interoperability

**Track:** 1  
**Gate id:** `pqc-correctness`  
**Release-blocking for platform:** **yes**  
**Command:** `npm run test:gate:pqc`

## Purpose

Establish measurable trust in the cryptographic foundation (ML-KEM/ML-DSA/hybrid) without claiming FIPS product validation.

## Locked fixtures

Canonical locked KATs / cell inventory live under [`fixtures/`](./fixtures/):

| Artifact | Coverage |
|----------|----------|
| `hybrid-combiner.kat.json` | ≥4 locked HKDF combiner vectors + naive-concat rejection |
| `ml-kem-deterministic.kat.json` | ML-KEM-512/768/1024 deterministic seed KATs (noble) |
| `ml-dsa-deterministic.kat.json` | ML-DSA-44/65/87 deterministic KATs (`extraEntropy=false`) |
| `cross-provider-cells.json` | Required noble↔sealed-HSM (all KEM sizes) + OpenSSL opt-in cell |
| `MANIFEST.json` | Floors (`officialStyleKatCases ≥ 10`) + honesty invariants |

Regenerate only intentionally: `npm run kats:generate-fixtures`.

## Exit criteria

1. Self-tests pass (`runPqcSelfTests`).  
2. Official-style KATs pass (`runOfficialStyleKats`) covering **all** ML-KEM and ML-DSA parameter sets plus locked deterministic fixtures; case count ≥ floor.  
3. Hybrid combiner **locked** vectors verify; naive concat rejected.  
4. Cross-path interop: noble encapsulate → sealed-HSM decapsulate for **ML-KEM-512/768/1024**.  
5. Hybrid encrypt/decrypt prefer rsa|pq exclusive modes behave as CONTRACTS.md.  
6. Optional OpenSSL PQ interop cell (`opensslPqInteropCell`):
   - `skipped` / lifecycle `not_detected` without OQS
   - `detected` when provider visible but **not** executed
   - `pass` only when `PQC_OPENSSL_PQ_EXEC=1` and OpenSSL encap/decap **execution** is verified
   - Never report detected-as-executed; default `pqcBackend` remains `noble-post-quantum`
7. External interop program (`npm run interop:external`) exercises independent `mlkem` / `mldsa-wasm` counterparts (CI job `external-interop`).

## Limitations owned

`L-PQC-01` … `L-PQC-03` (see `LIMITATIONS.md`). `L-PQC-04` is assurance-track accepted risk.  
Depth residual (scoped, not measured): `L-DEPTH-02` (`L-DEPTH-CAVP`) — NIST CAVP / independent module packs **`NOT_MEASURED`** / **`EXTERNAL`**. Deterministic KATs ≠ CAVP. See `docs/limitations-depth/`.

## Status

**partial** — all-parameter deterministic KATs + noble↔HSM cells locked in CI; OpenSSL OQS execution remains optional (`not_detected` / soft-skip in default environments). KATs ≠ FIPS validation.
