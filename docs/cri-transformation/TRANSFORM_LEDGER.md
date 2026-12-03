# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B64 tip (IR) | `dc4405db55ef7b1b7ea4346229ee10aaafd7c00b` → **PASS** |
| B65 tip (IR) | `49bca34bbf765b4e9aeeee8b9c4fff98ac24dd2f` → **PASS** |
| B65 implementation | `ee3da432d4341cbb03e74f69384806c7f2a677e5` |
| B66 implementation | `c4d24ddfea81cb3bc10b106df31834bad075475d` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B65 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` + Assurance leaves through `phase-3-residual-disposition` are **VERIFIED**. Tip at B65 IR: `49bca34` (edges **515** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**. **TX-DEP-006** remains **CLOSED**.

B66 continues **TX-P6-ASR** with the next clean reversible Assurance leaf (`phase-3-authorization` — composes local kickoff-gate + residual-disposition). Remaining ASR packages (`identity/`, `evidence-broker/`) are multi-file and deferred. Remaining PQM heavy-dep modules and discovery collectors/ stay deferred. After B66 IR, prefer next clean ASR package leaf if READY; else start first clean TX-P7-RES leaf.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B65 **515** / B66 **516** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B65-001 | Shared domain + façades + apps/cli + RI + discovery + PQM + Assurance through residual-disposition | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through validation-suite; Assurance façade + leaves through phase-3-authorization; Resilience + apps/cli | `IN_PROGRESS` |
| TX-B66-001 | Twelfth reversible Assurance leaf extract: `cvr/phase-3-authorization` → `capabilities/assurance/phase-3-authorization` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-DEP-006 | `cvr→migration` cleared by B62 — **CLOSED** | `CLOSED` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B64 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B65 | `49bca34` | **PASS** |

### B66 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B66** |
| Scope | TX-P6-ASR **twelfth reversible leaf module extract**: move `cvr/phase-3-authorization.ts` SoT into `capabilities/assurance/phase-3-authorization.ts`; leave compatibility re-export at `cvr/phase-3-authorization.ts`. Leaf move of existing authorization evidence helpers only — does **not** expand Phase 3 product scope beyond existing code, reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, weaken evidence isolation / identity / auth, or rewrite assurance verdicts. Composes local `./phase-3-kickoff-gate` + `./phase-3-residual-disposition`. Same symbol identity before/after. Same reversible leaf pattern as B18–B65. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen beyond existing SoT; resolving EXTERNAL_HOLD; inventing ACCEPTED_RISK owners; verdict rewrite / CVR weaken; heavy-dep PQM modules; discovery collectors/; multi-file ASR packages (`identity/`, `evidence-broker/`); TX-P7-RES leaf extracts. |

Update after Independent Review of B66.
