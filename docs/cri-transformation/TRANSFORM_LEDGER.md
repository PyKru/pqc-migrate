# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B76 tip (IR) | `14355b6dbfe6b69308b64b863a22cc3aca059139` → **PASS** |
| B77 tip (IR) | `3f2c739e5090b297f4d649e089e1c97665e7d115` → **PASS** |
| B77 implementation | `bda9df68631753ede5e1fff593de25286e551652` |
| B78 implementation | `36cccac15c6b932b247daa8e5f5206a144dad6a2` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B77 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` + heavy-dep `pilot` + `orchestration` + `estate` + Assurance leaves through `research` (B70–B74) + Resilience maturity + risk-engine are **VERIFIED**. Tip at B77 IR: `3f2c739` (edges **568** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**. **TX-DEP-006** remains **CLOSED**. TX-P7-RES clean reversible leaves remain exhausted. Deferred multi-file ASR packages exhausted.

B78 continues isolatable heavy-dep **TX-P5-PQM** with `bind-assurance` (last remaining non-execution heavy-dep). **execution skipped** as cutover-adjacent. Shared `risk-posture` remains shared-domain SoT. Discovery collectors/ stay deferred. After B78, prefer TX-P8-APP thin apps follow-on if READY.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B77 **568** / B78 **573** (+5) | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B77-001 | Shared domain + façades + apps/cli + RI + discovery + PQM through estate + Assurance through research + Resilience; B69 RES exhaustion; B70–B74 multi-file ASR | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P6-ASR | PQM leaves through validation-suite + B75–B78 heavy-dep; Assurance façade + leaves + B70–B74 multi-file directory extracts (exhausted) | `IN_PROGRESS` |
| TX-P7-RES | Resilience façade + maturity + risk-engine; **clean reversible leaves exhausted** (shared risk-posture stays shared SoT) | `VERIFIED_WITH_LIMITATIONS` |
| TX-B78-001 | Fourth isolatable heavy-dep PQM leaf: `migration/readiness/bind-assurance.ts` → `capabilities/pqc_migration/bind-assurance.ts` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-DEP-006 | `cvr→migration` cleared by B62 — **CLOSED** | `CLOSED` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B76 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B77 | `3f2c739` | **PASS** |

### B78 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B78** |
| Scope | TX-P5-PQM **fourth isolatable heavy-dep leaf**: move `migration/readiness/bind-assurance.ts` SoT into `capabilities/pqc_migration/bind-assurance.ts`; leave compatibility re-export at old path. Local-first single-operation readiness→assurance demo bind only — not production readiness / fleet orchestration / cutover; does not authorize production migrate or invent ACCEPTED_RISK owners. Deferred assurance SoT remains under `migration/assurance/`. `run-demo` stays under `migration/readiness/`. **execution skipped** as cutover-adjacent. Same symbol identity before/after. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; inventing ACCEPTED_RISK owners; verdict rewrite / CVR weaken; execution extract; discovery collectors/; shared `risk-posture` relocation; migrating `migration/assurance/` package. |

Update after Independent Review of B78.
