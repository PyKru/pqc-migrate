# Clean-environment reproduction (independent verifier)

**Package version:** `0.1.0`  
**Purpose:** Reproduce verification in a second environment that did not generate the original test-runner artifacts.

> This package provides locally reproducible cryptographic interoperability and execution evidence. It is not third-party certification, independent organizational attestation, or proof of FIPS 140-3 validation.

---

## What “clean” means

1. Fresh checkout of the recorded `commitSha` (from the cross-provider report / manifest).  
2. Fresh `npm ci` (no reuse of the generator’s `node_modules` session state required — a new install is enough).  
3. Invoke the **independent verifier entrypoint**, not `interop:external` alone.  
4. Do not edit artifact JSON before verifying.

---

## Steps

```bash
# 1. Clean tree at the recorded commit
git fetch --all
git checkout <commitSha-from-manifest>
npm ci

# 2. Place the three artifacts + manifest siblings in a directory, e.g.:
#    ARTIFACTS=/path/to/external-evidence
# Required:
#    cross-provider-interoperability-report.json
#    provider-execution-attestation.json
#    manifest.json (+ hashed siblings listed in manifest.artifactHashes)

# 3. Independent verification (separate process / clean flag)
npx tsx scripts/independent-evidence-verify.ts \
  --dir "$ARTIFACTS" \
  --out "$ARTIFACTS" \
  --clean-env

# 4. Build consolidated assurance summary
npx tsx scripts/assurance-summary.ts --dir "$ARTIFACTS"
```

Expected outputs:

- `evidence-integrity-verification-report.json` (verifier role = `independent-verifier`)
- `consolidated-assurance-summary.json` (references all three artifacts)

---

## Acceptance checks the verifier must cover

| # | Criterion |
|---|-----------|
| 1 | 12 positive interop cells re-executed and matched |
| 2 | Negative interop cells re-executed |
| 3 | Hybrid cells re-executed |
| 4 | Tamper fixture detects contentSha256 mismatch |
| 5 | Missing-artifact fixture detected |
| 6 | Clean-environment flag / provenance recorded |
| 7 | Generator vs verifier provenance checked |
| 8 | No secrets in artifacts |
| 9 | Gates green (`npm run test:gates`) — run separately |
| 10 | Version still `0.1.0` |

---

## Boundary

Successful clean-environment verification strengthens **portability and trustworthiness** of the evidence package.

Do **not** weaken the disclaimer above to appear more enterprise-ready. See [`../ASSURANCE-BOUNDARY.md`](../ASSURANCE-BOUNDARY.md).
