# External Interoperability Validation Program — implementation summary

**Package version:** `0.1.0` (unchanged)  
**Suite:** `npm test` → **184** passed · `npm run test:gates` → all four gates green  
**Program command:** `npm run interop:external`

## 1. What shipped

Independent, reproducible external interoperability validation:

- Provider inventory + independence assessment (`provider-inventory.json`)
- Compatibility matrix (`compatibility-matrix.json`)
- Cross-provider harness (ML-KEM both directions; ML-DSA both directions; hybrid; negatives)
- OpenSSL OQS **execution** path behind opt-in (`PQC_OPENSSL_PQ_EXEC=1`) with honest lifecycle when absent
- Evidence manifests with SHA-256 artifact hashes + independent verify command
- CI job `external-interop` (required counterparts) + optional `external-interop-openssl-oqs`

## 2. Provider independence

| Id | Independent of noble? | Role |
|----|----------------------|------|
| `noble-post-quantum` | baseline | Default execution |
| `mlkem-js` (`mlkem` / dajiaji) | **yes** | ML-KEM counterpart |
| `mldsa-wasm` (dchest) | **yes** | ML-DSA counterpart |
| `hsm-sealed` | **no** (same crypto core) | Custody path only |
| `openssl-provider` (default PQ) | **no** | Classical OpenSSL + noble PQ |
| `oqs-openssl-provider` | **yes when executed** | Optional; detection ≠ execution |

## 3. Executed results (this host)

Sample run summary (see `runs/latest-manifest.json`):

- **passed:** 19 (incl. kem×6, sig×6, hybrid, negatives that assert rejection, alg-correctness cell)
- **unsupported:** 2 (explicit)
- **requires_external_infrastructure:** 2 (OpenSSL OQS absent on OpenSSL 3.0.13)
- **failed:** 0
- **opensslOqs.lifecycle:** `not_detected`
- **opensslOqs.executedThroughOpenSsl:** `false`

## 4. OpenSSL OQS

| Condition | Result |
|-----------|--------|
| Module absent | `not_detected` / cell `skipped` |
| Module listed, no opt-in | `detected` — **not** pass |
| Opt-in + OpenSSL &lt; 3.4 | `loaded` — fail-closed, no silent noble claim |
| Opt-in + encap/decap ok | `execution_verified` / `passed` |

## 5. Reproduction

```bash
git checkout <manifest.commitSha>
npm ci
npm run interop:external
npm run interop:external:verify -- docs/evidence/external/runs/latest-manifest.json
npm test
npm run test:gates
```

## 6. Remaining limitations

- Host OpenSSL 3.0.13 cannot run `pkeyutl -encap` (needs ≥3.4) even if oqs-provider were installed.
- Third-party lab attestation / CMVP still not claimed.
- Default application dispatch remains noble (intentional).
