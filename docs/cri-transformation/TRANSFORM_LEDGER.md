# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B75 tip (IR) | `66d2a09cd084ced950813b214b3b4130c9503e7b` → **PASS** |
| B76 tip (IR) | `14355b6dbfe6b69308b64b863a22cc3aca059139` → **PASS** |
| B76 implementation | `007475fa3b37738c1f4ccc8cd77fa4349d2f6419` |
| B77 implementation | `bda9df68631753ede5e1fff593de25286e551652` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B76 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` + heavy-dep `pilot` + `orchestration` + Assurance leaves through `research` (B70–B74) + Resilience maturity + risk-engine are **VERIFIED**. Tip at B76 IR: `14355b6` (edges **564** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**. **TX-DEP-006** remains **CLOSED**. TX-P7-RES clean reversible leaves remain exhausted. Deferred multi-file ASR packages exhausted.

B77 continues isolatable heavy-dep **TX-P5-PQM** with the next smallest safely reversible candidate (`estate/` — smaller than bind-assurance; execution skipped as cutover-adjacent). Remaining heavy-dep: bind-assurance / execution. Shared `risk-posture` remains shared-domain SoT. Discovery collectors/ stay deferred.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B76 **564** / B77 **568** (+4) | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B76-001 | Shared domain + façades + apps/cli + RI + discovery + PQM through orchestration + Assurance through research + Resilience; B69 RES exhaustion; B70–B74 multi-file ASR | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P6-ASR | PQM leaves through validation-suite + B75–B77 heavy-dep; Assurance façade + leaves + B70–B74 multi-file directory extracts (exhausted) | `IN_PROGRESS` |
| TX-P7-RES | Resilience façade + maturity + risk-engine; **clean reversible leaves exhausted** (shared risk-posture stays shared SoT) | `VERIFIED_WITH_LIMITATIONS` |
| TX-B77-001 | Third isolatable heavy-dep PQM leaf: `migration/estate/assess-enterprise.ts` → `capabilities/pqc_migration/estate.ts` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-DEP-006 | `cvr→migration` cleared by B62 — **CLOSED** | `CLOSED` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B75 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B76 | `14355b6` | **PASS** |

### B77 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B77** |
| Scope | TX-P5-PQM **third isolatable heavy-dep leaf**: move `migration/estate/assess-enterprise.ts` SoT into `capabilities/pqc_migration/estate.ts`; leave compatibility re-export at old path. Chosen as next smallest safely reversible among remaining (estate 212 lines vs bind-assurance 224; **execution skipped** as cutover-adjacent). Lab/representative estate coherence assessment only — does not authorize production migrate / cutover; does not invent ACCEPTED_RISK owners. Deferred discovery remains under `migration/discovery/`. Same symbol identity before/after. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; inventing ACCEPTED_RISK owners; verdict rewrite / CVR weaken; remaining heavy-dep PQM (bind-assurance / execution); discovery collectors/; shared `risk-posture` relocation. |

Update after Independent Review of B77.
