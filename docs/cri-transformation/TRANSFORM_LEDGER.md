# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B67 tip (IR) | `2242c07e1398cca88ee76e1439f77177b5c3e3fd` → **PASS** |
| B68 tip (IR) | `b7fe847a8dae428929b3a53d3c5b0f706c0cce7d` → **PASS** |
| B68 implementation | `93dfdfaae46ea0fa49215d7302ebb983057d25ae` |
| B69 | **NO_READY_LEAF** — TX-P7-RES clean reversible leaves exhausted |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B68 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` + Assurance leaves through `phase-3-authorization` + Resilience maturity + risk-engine leaves are **VERIFIED**. Tip at B68 IR: `b7fe847` (edges **516** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**. **TX-DEP-006** remains **CLOSED**.

**TX-P7-RES clean reversible leaves exhausted** after B68. Remaining Resilience surface is shared-domain `risk-posture` SoT (`shared/domain/policy/risk-posture.ts`) — must **not** move under capabilities (ideal `shared` edges are `shared`-only; shared→capabilities forbidden). `engines/risk/*` are thin compat re-exports only.

### B69 status — NO_READY_LEAF (TX-P7-RES)

No further single-file reversible RES leaf is READY. Preferred next READY work (coordinator authorize before extract):

1. **Preferred:** deferred **multi-file ASR** under TX-P6-ASR — start with smallest reversible package (`cvr/organizational-exposure/` ≈3 files / 283 LOC), then named deferred `evidence-broker/` / `identity/`, then `exposure/` / `research/` (larger). Pattern expansion: directory extract + compat re-export barrel at old path (not a mass move of unrelated modules).
2. **Alt:** remaining **heavy-dep PQM** (`bind-assurance` / estate / pilot / orchestration / execution) — only if a reversible leaf can be isolated without dual-inventory merge.
3. **Alt:** **apps/platform** (TX-P8-APP follow-on) — thin apps surfaces only; do not rewrite working `cli/pqc-migrate.ts` SoT; no empty `apps/api` / `apps/web` theater.

Discovery collectors/ remain deferred. Holds unchanged.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B68 **516** (RES clean leaves exhausted) | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B68-001 | Shared domain + façades + apps/cli + RI + discovery + PQM + Assurance + Resilience maturity + risk-engine | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P6-ASR | PQM leaves through validation-suite; Assurance façade + leaves through phase-3-authorization; multi-file ASR deferred | `IN_PROGRESS` |
| TX-P7-RES | Resilience façade + maturity + risk-engine; **clean reversible leaves exhausted** (shared risk-posture stays shared SoT) | `VERIFIED_WITH_LIMITATIONS` |
| TX-B69-001 | No READY TX-P7-RES leaf — shared risk-posture relocation forbidden; awaiting coordinator route to multi-file ASR / heavy-dep PQM / apps | `NO_READY_LEAF` |
| TX-DEP-006 | `cvr→migration` cleared by B62 — **CLOSED** | `CLOSED` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B67 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B68 | `b7fe847` | **PASS** |

### B69 (status tip — NO_READY_LEAF)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B69** |
| Scope | **No extract.** TX-P7-RES clean reversible leaves exhausted after B68 (`maturity`, `risk-engine`). Remaining Resilience-related SoT is shared-domain `risk-posture` — relocation into capabilities would open forbidden `shared→capabilities`. Status-only ledger/docs update; holds unchanged. |
| Out of scope | Any code move; shared SoT relocation; multi-file ASR / heavy-dep PQM / apps extracts without coordinator authorization; mass moves; dual-inventory merge; rename; Phase-3 / hold reopen; CVR weaken / verdict rewrite. |
| Preferred next (authorize) | (1) multi-file ASR package extract — prefer smallest `organizational-exposure/`, then `evidence-broker/` / `identity/`; (2) isolatable heavy-dep PQM leaf; (3) TX-P8-APP thin apps follow-on. |

Update after Independent Review of B69 status tip (or coordinator route authorization).
