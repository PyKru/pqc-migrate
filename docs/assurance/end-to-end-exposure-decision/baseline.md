# Baseline reproduction

**Review mode:** Independent end-to-end exposure-decision verification (review-only; no production code changes).  
**Reviewed tip:** `e1ae54d60079e794a8618f2295af4c5f088f86ec`  
**Branch:** `main`  
**Package:** `0.1.0`  
**Node:** `v22.23.4` · **npm:** `10.9.9`

## Working tree

Unrelated dirty/untracked files under `docs/evidence/external/` and `migration-readiness/` were present and **excluded** from this review surface. Discovery/intelligence/migration assurance sources matched the reviewed tip for the purposes of this audit.

## Suite results (this checkout)

| Command | Result |
|---------|--------|
| `npm run test:passive-network` | **35/35** |
| `npm run test:discovery` | **55/55** |
| `npm run test:intelligence` | **13/13** |
| `npm run test:assurance:p0` | **7/7** |
| `npm run test:assurance:p0-1` | **19/19** |
| `npm test` | **311/311** |
| `npm run review:passive-network` | PASS=17 PARTIAL=5 FAIL=0 (PASS-ADV-15 **PASS**) |
| `npm run review:passive-network:sem` | `SEM_INDEPENDENTLY_VERIFIED` (12/12) |
| `npx tsx scripts/e2e-exposure-decision-review-probe.ts` | PASS=24 FAIL=1 PARTIAL=5 → see `adversarial-matrix.md` |
| `npm run demo:passive-network` | success |
| `npm run demo:intelligence` | success |

## Historical vs current

| Area | Previously reported | This checkout |
|------|--------------------:|--------------:|
| Discovery | 28/28 | **55/55** (grew with SEM/integrity tests) |
| Intelligence | 13/13 | **13/13** |
| Passive | 8/8 | **35/35** |
| Full suite | 311/311 | **311/311** |
| Package | 0.1.0 | **0.1.0** |

## Separation of prior verdicts

| Track | Verdict | Scope |
|-------|---------|-------|
| SEM-01/SEM-02 | `SEM_INDEPENDENTLY_VERIFIED` | Cryptographic field semantics |
| PASS-ADV-15 | `ADV15_INDEPENDENTLY_VERIFIED` | Artifact digest re-hash |
| This milestone | see `final-verdict.md` | End-to-end exposure decisions |
