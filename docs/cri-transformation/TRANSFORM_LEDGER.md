# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B77 tip (IR) | `3f2c739e5090b297f4d649e089e1c97665e7d115` → **PASS** |
| B78 tip (IR) | `3f596f3531afe1257a05c84f459f68b5375c79d2` → **PASS** |
| B78 implementation | `36cccac15c6b932b247daa8e5f5206a144dad6a2` |
| B79 implementation | `99514000d705089e461548e61fab58acf080df6f` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B78 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` + heavy-dep `pilot` / `orchestration` / `estate` / `bind-assurance` + Assurance leaves through `research` (B70–B74) + Resilience maturity + risk-engine are **VERIFIED**. Tip at B78 IR: `3f596f3` (edges **573** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**. **TX-DEP-006** remains **CLOSED**. TX-P7-RES clean reversible leaves remain exhausted. Deferred multi-file ASR packages exhausted. Isolatable non-execution heavy-dep PQM leaves exhausted (**execution** remains cutover-adjacent deferred).

B79 continues authorized **TX-P8-APP** with a thin apps/cli operator-CLI satellite SoT route table (discovery only — no working-CLI rewrite; no empty `apps/api` / `apps/web` theater; no mass moves). Shared `risk-posture` remains shared-domain SoT. Discovery collectors/ stay deferred.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B78 **573** / B79 **573** (net 0) | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B78-001 | Shared domain + façades + apps/cli + RI + discovery + PQM through bind-assurance + Assurance through research + Resilience; B69 RES exhaustion; B70–B74 multi-file ASR | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P6-ASR | PQM leaves through validation-suite + B75–B78 heavy-dep (execution deferred); Assurance façade + leaves + B70–B74 multi-file directory extracts (exhausted) | `IN_PROGRESS` |
| TX-P7-RES | Resilience façade + maturity + risk-engine; **clean reversible leaves exhausted** (shared risk-posture stays shared SoT) | `VERIFIED_WITH_LIMITATIONS` |
| TX-P8-APP | B17 thin apps/cli entry + B79 operator-CLI satellite route table | `IN_PROGRESS` |
| TX-B79-001 | Thin TX-P8-APP follow-on: `apps/cli/operator-cli-routes.ts` catalogs working `cli/*.ts` SoT paths (no rewrite / no theater / no mass move) | `IMPLEMENTED_PENDING_REVIEW` |
| TX-DEP-006 | `cvr→migration` cleared by B62 — **CLOSED** | `CLOSED` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B77 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B78 | `3f596f3` | **PASS** |

### B79 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B79** |
| Scope | TX-P8-APP **thin apps follow-on**: add `apps/cli/operator-cli-routes.ts` discovery-only catalog of existing working CLI satellite SoT paths (`cli/pqc-migrate.ts`, `cli/cri-research.ts`, `cli/cvr-research.ts`, `cli/cvr-phase3.ts`). Does **not** rewrite or relocate any working CLI module. No empty `apps/api` / `apps/web` theater. No mass moves. Compat not required (no file moves). Holds unchanged. Execution remains cutover-adjacent deferred. |
| Out of scope | Working-CLI rewrite; empty sibling theater; mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; inventing ACCEPTED_RISK owners; verdict rewrite / CVR weaken; execution extract; discovery collectors/; shared `risk-posture` relocation. |

Update after Independent Review of B79.
