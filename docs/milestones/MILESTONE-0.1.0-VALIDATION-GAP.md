# PQC Migrate v0.1.0 — Validation workstream gap analysis

**Product version remains:** `0.1.0` (no release bump)  
**Baseline suite:** `npm test` → **162 passed (floor ≥157)** (updated 2026-11-29; was 119 at doc creation)  
**Baseline gates:** `npm run test:gates`  
**Principle:** Advance discovery→migrate→validate evidence under **v0.1.0**. Do not claim a new version number. Do not claim completion without reproducible tests.

These workstreams came from the validation skill (E2E, PQC interop, historical RSA protection, real HSM/KMS, etc.). They deepen **0.1.0** quality; they are not a silent rebrand to a later minor.

---

## Acceptance-style criteria (mapped to 0.1.0)

| # | Criterion | Status (2026-11-29) | Notes |
|---|-----------|---------------------|-------|
| 1 | Existing 0.1.0 functionality remains | **Met** | Preserve; regression via full suite |
| 2 | End-to-end DISCOVER→…→AUDIT workflow | **Met** | Estate + `tests/integration/e2e-lifecycle.test.ts` |
| 3 | PQC ops + applicable vectors | **Partial** | Selftest/KATs green; CAVP boundary documented |
| 4 | Provider interoperability | **Partial** | noble↔`mlkem`/`mldsa-wasm` (independent); noble↔sealed-HSM (same lineage); SoftHSM classical; OpenSSL PQ execution optional |
| 5 | Hybrid configurations tested | **Partial** | See `docs/migration/interoperability.md` |
| 6 | Historical RSA migration (synthetic) | **Met** | E2E rewrap + Waves 1–4 playbook / elevated posture |
| 7 | Integrity independently validated | **Partial** | Checkpoint hash in E2E |
| 8 | Recovery/rollback tested | **Partial** | E2E restore path |
| 9 | ≥1 real HSM/KMS integration | **Partial** | SoftHSM2 PKCS#11 **software fixture** in CI (`PQC_REQUIRE_SOFTHSM=1`); live cloud/hardware still open |
| 10 | Provider capability matrix | **Met** | `docs/migration/provider-compatibility.md` (+ cloud-kms-mock scaffolding) |
| 11 | Reproducible benchmarks | **Partial** | `npm run bench` + docs/migration/performance.md |
| 12 | Security assessment evidence | **Partial** | Assessment docs + fuzz corpus (`npm run test:fuzz`) |
| 13 | CI/CD passes | **Met** | Platform + four gates + security.yml |
| 14 | Docs match reality | **Partial** | Keep synced with LIMITATIONS / GATE.md |

---

## Independent products (still not “done” via core 0.1.0 alone)

| Product | Version label | Note |
|---------|---------------|------|
| `runtime-visibility` | `0.1.0-alpha` | Independent gate; ALPN/SNI + mapped cipher dictionary ≥20 + `dictionaryMetrics` (not promoted to 0.2.0) |
| `enterprise-key-custody` | `0.1.0-software-sealed+pkcs11-softhsm` | SoftHSM fixture in CI; promote to `0.2.0-cloud` / `0.2.0-pkcs11` only with live soak / vendor hardware |

---

## Remaining open (do not mark Met without evidence)

1. Live cloud KMS soak → GATE `0.2.0-cloud` (mock alone is not enough).  
2. Vendor hardware PKCS#11 → GATE `0.2.0-pkcs11` (SoftHSM remains fixture-only).  
3. OpenSSL OQS encapsulate/decapsulate routing when module present — **implemented behind `PQC_OPENSSL_PQ_EXEC=1`**; default hosts soft-skip (`not_detected`).  
4. External attestation under `docs/evidence/external/` — **local evidence program + schema shipped**; third-party attestation still open (REVIEW ≠ lab).  
5. Human design-partner invite (`docs/pilot/design-partner-invite.md`).
