# Gate: PQC correctness & cryptographic interoperability

**Track:** 1  
**Gate id:** `pqc-correctness`  
**Release-blocking for platform:** **yes**  
**Command:** `npm run test:gate:pqc`

## Purpose

Establish measurable trust in the cryptographic foundation (ML-KEM/ML-DSA/hybrid) without claiming FIPS product validation.

## Exit criteria

1. Self-tests pass (`runPqcSelfTests`).  
2. Official-style KATs pass (`runOfficialStyleKats`).  
3. Hybrid combiner vectors verify; naive concat rejected.  
4. Cross-path interop: noble encapsulate → sealed-HSM decapsulate (or reverse) for ML-KEM-768.  
5. Hybrid encrypt/decrypt prefer rsa|pq exclusive modes behave as CONTRACTS.md.  
6. Optional OpenSSL PQ interop cell (`opensslPqInteropCell`):
   - `skipped` / lifecycle `not_detected` without OQS
   - `detected` when provider visible but **not** executed
   - `pass` only when `PQC_OPENSSL_PQ_EXEC=1` and OpenSSL encap/decap **execution** is verified
   - Never report detected-as-executed; default `pqcBackend` remains `noble-post-quantum`
7. External interop program (`npm run interop:external`) exercises independent `mlkem` / `mldsa-wasm` counterparts (CI job `external-interop`).

## Limitations owned

`L-PQC-01` … `L-PQC-03` (see `LIMITATIONS.md`). `L-PQC-04` is assurance-track accepted risk.

## Status

**partial** — independent JS counterparts locked in CI; OpenSSL OQS execution remains optional (`not_detected` / soft-skip in default environments).
