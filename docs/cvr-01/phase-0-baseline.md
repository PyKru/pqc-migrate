# CVR-01 Phase 0 — Baseline and Reuse Discovery

**Status:** Phase 0 complete  
**CVR-01 implementation status:** not started (coding gate closed until Phase 0 accepted)  
**Branch:** `main`  
**Baseline commit:** `57aba0f40b77e96d17def566202d5fd4a30ef309`  
**Package version:** `0.1.0` (must remain unchanged through CVR-01)  
**Date recorded:** 2026-11-30  

---

## 1. Mission gate

Per assignment: **first implementation action is Phase 0 — not coding.**

This document records baseline identity, historical assurance statuses, executed regression commands, and points to the reuse map. Feature work for Phases 1–7 must not begin until this gate is acknowledged.

---

## 2. Guardrails (locked)

1. **Consume existing evidence/assurance interfaces** — no parallel trust, integrity, custody, or migration engines.  
2. **Anthropic-style scenarios stay fictional/synthetic** — secondary rumors must not become confirmed cryptographic findings.  
3. **UNKNOWN / REQUIRES_EXPERT_REVIEW must remain first-class outcomes** — a system that always answers confidently is unsafe.  
4. **INV-CUST independent-review boundary remains clear** — CVR-01 must not silently promote INV-CUST or merge historical tracks into one PASS.

---

## 3. Historical assurance tracks (separate — do not merge)

| Track | Locked status | Primary record |
|---|---|---|
| P0 / P0.1 | Remediated in code; independent closure tracked separately in migration docs | `docs/migration/p0-1-remediation-summary.md` |
| SEM-01 / SEM-02 | `SEM_INDEPENDENTLY_VERIFIED` | `docs/discovery/passive-network-sem-independent-reverification.md` |
| PASS-ADV-15 | `ADV15_INDEPENDENTLY_VERIFIED` | `docs/discovery/passive-network-evidence-integrity-reverification.md` |
| E2E-EXP-01..03 / E2E exposure-decision | `VERIFIED_WITH_LIMITATIONS` | `docs/assurance/end-to-end-exposure-decision/final-verdict.md` |
| TB-REV Round-1 | `READY_AFTER_REMEDIATION` (historical tip) | `.../trust-boundary-reverification/final-verdict.md` |
| TB-REV Round-2 | `READY_AFTER_REMEDIATION` (historical) | `.../round-2/final-verdict.md` |
| TB-REV-02-R2 / Round-3 | Finding closed; Round-3 `VERIFIED_WITH_LIMITATIONS` | `.../round-3/final-verdict.md` |
| **INV-CUST** | Store IR **`PASS_WITH_LIMITATIONS`** (`6a09229` / `c25e660`; tip disposition `docs/assurance/inventory-custody/independent-review.md`) | `docs/assurance/inventory-custody/` |

Early Emergency CVR slice (`intelligence/cvr/`, commit `57aba0f`) is a **precursor integration**, not independent verification of CVR-01 and not an INV-CUST promotion.

---

## 4. Baseline commands executed (this Phase 0 pass)

| Command | Result |
|---|---|
| `npx tsc --noEmit -p tsconfig.json` | exit 0 |
| `npm run test:cvr` | 1 file / **5** tests passed |
| `npm run test:intelligence` | 7 files / **72** tests passed |
| `npm run test:discovery` | 10 files / **60** tests passed |
| `npm run test:passive-network` | 3 files / **35** tests passed |
| `npx vitest run tests/unit/intelligence/inv-cust-inventory-custody.test.ts` | **6** tests passed |
| `npm run test:assurance` | 1 file / **12** tests passed |
| `npm run test:e2e-exposure-trust-boundary` | 1 file / **1** test passed |
| `npm run review:e2e-trust-boundary-r3` | **PASS 11 / FAIL 0** (probe JSON not committed; tree restored) |

Full `npm test` was **not** re-run in this Phase 0 documentation pass after the above focused suite (last full green on tip family: 59 files / 380 tests at INV-CUST completion). Phase 7 / final report must re-run full suite and report actuals.

---

## 5. Existing public surfaces to integrate

See [architecture-reuse-map.md](./architecture-reuse-map.md) for full tables.

**Summary:** Discovery inventory → intelligence ingest/normalize/match/exposure/recommend/reassess → evidence-trust + INV-CUST receipts → migration assurance (`authorizeFromRecommendation`, run/verify/rollback) → early `runEmergencyCvr` strategy spine.

**Must not duplicate:** collectors, CBOM bridge, evidence re-hash, HMAC custody, assurance durable executor, exposure state vocabulary.

---

## 6. Anticipated CVR-01 extensions (deferred to Phase 1+)

Documented only — **not implemented in Phase 0**:

- Durable VulnerabilityResponseCase + state machine  
- Explicit RiskAssessment vs scientific confidence  
- Approval binding / plan substitution rejection  
- ValidationResult that can fail after command success  
- Full CVR-01..20 adversarial matrix + `examples/cvr/` demo  
- `pqc cvr` CLI  
- Independent-review pack under `docs/cvr-01/`

---

## 7. Phase 0 exit criteria

| Criterion | Met? |
|---|---|
| Branch / commit / package recorded | Yes |
| Relevant existing tests executed and reported | Yes (focused) |
| Subsystems inspected | Yes |
| `architecture-reuse-map.md` created | Yes |
| Historical assurance statuses recorded as separate | Yes |
| INV-CUST boundary explicit | Yes |
| Interface extensions identified without coding them | Yes |
| Feature coding deferred | Yes |

**Next allowed step:** Phase 1 — domain model and case lifecycle (only after coordinator/operator acknowledgment of this Phase 0 pack).

---

## 8. Supplemental discovery inventory

Detailed per-collector / per-export tables (from a parallel Phase 0 discovery pass) are linked from [architecture-reuse-map.md](./architecture-reuse-map.md) appendix and stored at:

`/cursor/stores/bc-0cb86bf3-7e2a-4671-bb84-a1b911b4461d/internal/cvr-01-phase0-reuse-inventory.md`

That inventory reinforces: default disposition is reuse-unchanged for discovery/CBOM/intelligence/evidence-trust/INV-CUST/migration assurance; compose+selective-modify for `intelligence/cvr/`; additive CLI later.
