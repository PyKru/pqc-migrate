# External Interoperability Validation Program — implementation summary

**Package version:** `0.1.0` (unchanged)  
**Evidence schema:** manifest `1.1.0` (hash conventions + expanded outcomes)  
**Suite:** `npm run test:gates` → all four gates green  
**Program command:** `npm run interop:external`

## 1. What shipped

Independent, reproducible external interoperability validation:

- Provider inventory + independence assessment (`provider-inventory.json`)
- Compatibility matrix (`compatibility-matrix.json`)
- Cross-provider harness (ML-KEM both directions; ML-DSA both directions; hybrid; negatives)
- OpenSSL OQS **execution** path behind opt-in (`PQC_OPENSSL_PQ_EXEC=1`) with honest lifecycle when absent
- Evidence manifests with **raw-file** SHA-256 artifact hashes + **canonical** report content digests
- Independent verifier (separate process) + consolidated assurance summary with concrete AC verification records

## 2. Hash conventions (reconciled)

See [`HASH-CONVENTIONS.md`](./HASH-CONVENTIONS.md).

- Manifest `artifactHashes` → raw-file SHA-256
- Report `contentSha256` → canonical JSON excluding digests
- Verifier rejects stale/mismatched `runId` and never silently regenerates subjects

## 3. Outcome semantics

| Outcome | Meaning |
|---------|---------|
| `passed` | Positive cryptographic agreement / expected success |
| `verification_false` | Verify/compare returned boolean false (not an exception) |
| `input_rejected` | Malformed/truncated input threw / rejected |
| `unsupported` | Explicit unsupported parameter/algorithm/provider role |
| `not_detected` | Optional capability absent |
| `requires_external_infrastructure` | Needs external module/version not present |
| `execution_error` | Unexpected throw / infrastructure failure |

Unsupported and external-infrastructure outcomes are **not** counted as passed.

## 4. Hybrid evidence discipline

| Kind | Claim |
|------|-------|
| `combiner-vector-validation` | Self-provider combiner vectors |
| `self-provider-protocol-validation` | CONTRACTS hybrid encrypt/decrypt |
| `hybrid-malformed-input-rejection` | Fail-closed malformed envelope |
| `cross-provider-hybrid-interoperability` | **Not claimed** in v0.1.0 (`unsupported`) |

`claims.independentHybridInteropClaimed` is always `false`.

## 5. Provider independence

| Id | Independent of noble? | Role |
|----|----------------------|------|
| `noble-post-quantum` | baseline | Default execution |
| `mlkem-js` (`mlkem` / dajiaji) | **yes** | ML-KEM counterpart |
| `mldsa-wasm` (dchest) | **yes** | ML-DSA counterpart |
| `hsm-sealed` | **no** (same crypto core) | Custody path only |
| `openssl-provider` (default PQ) | **no** | Classical OpenSSL + noble PQ |
| `oqs-openssl-provider` | **yes when executed** | Optional; detection ≠ execution |

## 6. Executed results (this host)

See `artifacts/latest/manifest.json` / `runs/latest-manifest.json`:

- **passed:** 15 (12 positive interop + combiner + self-hybrid encrypt + alg-correctness)
- **verification_false:** 1 (tampered signature negative — assertion met)
- **input_rejected:** 3 (truncated CT, malformed hybrid, invalid PK)
- **unsupported:** 4 (incl. cross-provider hybrid not claimed)
- **not_detected:** 2 (OQS absent)
- **failed / execution_error:** 0
- **opensslOqs.lifecycle:** `not_detected`
- **opensslOqs.executedThroughOpenSsl:** `false`

## 7. Acceptance criteria (independent verifier)

| ID | Status | Notes |
|----|--------|-------|
| AC-01 | pass | 12 positive cells re-executed |
| AC-02 | pass | ≥7 negative cells re-executed |
| AC-03 | pass | 3 core hybrid cells; no independent hybrid claim |
| AC-04 | pass | Tamper fixture rejects altered content digest |
| AC-05 | pass | Missing-artifact fixture |
| AC-06 | pass | `--clean-env` independent verifier |
| AC-07 | pass | Provenance block |
| AC-08 | pass | Secret scan every JSON/MD artifact |
| AC-09 | pass | Four gates green (`gates-status.json`) |
| AC-10 | pass | Package remains `0.1.0` |
| AC-11 | pass | Provider execution re-probe |

Concrete verification records are listed under each criterion in `consolidated-assurance-summary.json`.

## 8. Reproduction

```bash
git checkout <manifest.commitSha>
npm ci
npm run interop:external
npm run interop:external:verify -- docs/evidence/external/runs/latest-manifest.json
npm run interop:evidence:verify -- --dir docs/evidence/external/artifacts/latest --clean-env
npm run interop:assurance-summary -- --dir docs/evidence/external/artifacts/latest
npm run test:gates
```

See [`verification/README.md`](./verification/README.md) and [`verification/CLEAN-ENVIRONMENT.md`](./verification/CLEAN-ENVIRONMENT.md).

## 9. Assurance boundary (do not weaken)

> This package provides locally reproducible cryptographic interoperability and execution evidence. It is not third-party certification, independent organizational attestation, or proof of FIPS 140-3 validation.

See [`ASSURANCE-BOUNDARY.md`](./ASSURANCE-BOUNDARY.md).

## 10. Remaining limitations

- Host OpenSSL 3.0.13 cannot run `pkeyutl -encap` (needs ≥3.4) even if oqs-provider were installed.
- Third-party lab attestation / CMVP still not claimed.
- Default application dispatch remains noble (intentional).
- Cross-provider hybrid interoperability is explicitly unsupported in v0.1.0.
