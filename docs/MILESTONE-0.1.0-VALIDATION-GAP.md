# PQC Migrate v0.1.0 — Validation workstream gap analysis

**Product version remains:** `0.1.0` (no release bump)  
**Baseline suite:** `npm test` → **119 passed / 0 failed** (verified on this branch)  
**Baseline gates:** `npm run test:gates`  
**Principle:** Advance discovery→migrate→validate evidence under **v0.1.0**. Do not claim a new version number. Do not claim completion without reproducible tests.

These workstreams come from the validation skill (E2E, PQC interop, historical RSA protection, real HSM/KMS, etc.). They deepen **0.1.0** quality; they are not a silent rebrand to 0.6.0.

---

## Acceptance-style criteria (mapped to 0.1.0)

| # | Criterion | Baseline | Plan under 0.1.0 |
|---|-----------|----------|------------------|
| 1 | Existing 0.1.0 functionality remains | **Met** | Preserve; regression via full suite |
| 2 | End-to-end DISCOVER→…→AUDIT workflow | **Gap** | Add synthetic estate + integration tests |
| 3 | PQC ops + applicable vectors | **Partial** | Keep selftest/KATs; document CAVP boundary |
| 4 | Provider interoperability | **Partial** | noble↔sealed-HSM; SoftHSM PKCS#11 for classical |
| 5 | Hybrid configurations tested | **Partial** | Document tested combos in interoperability.md |
| 6 | Historical RSA migration (synthetic) | **Partial** | E2E envelope rewrap + rollback evidence |
| 7 | Integrity independently validated | **Partial** | Checkpoint hash in E2E |
| 8 | Recovery/rollback tested | **Partial** | E2E restore path |
| 9 | ≥1 real HSM/KMS integration | **Gap** | SoftHSM2 PKCS#11 (not simulated-only) |
| 10 | Provider capability matrix | **Gap** | `docs/provider-compatibility.md` |
| 11 | Reproducible benchmarks | **Partial** | Keep `npm run bench` + docs/performance.md |
| 12 | Security assessment evidence | **Partial** | `docs/security-assessment.md` + register |
| 13 | CI/CD passes | **Met** | Keep gates |
| 14 | Docs match reality | **Partial** | Fill missing docs; no version inflation |

---

## Independent products (still not “done” via core 0.1.0 alone)

| Product | Version label | Note |
|---------|---------------|------|
| `runtime-visibility` | `0.1.0-alpha` | Independent gate |
| `enterprise-key-custody` | was `software-sealed` → promote only with SoftHSM evidence | Independent gate |

---

## Implementation order (this change set)

1. This gap analysis (version stays **0.1.0**).  
2. End-to-end integration tests (Workstream 1).  
3. SoftHSM PKCS#11 real adapter + matrix.  
4. Docs + evidence register.  
5. Record test evidence; do not bump `package.json` version.
