# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B78 tip (IR) | `3f596f3531afe1257a05c84f459f68b5375c79d2` → **PASS** |
| B79 tip (IR) | `71038ce68bfc23e94ff3b5877e25b1cb6f831002` → **PASS** |
| B79 implementation | `99514000d705089e461548e61fab58acf080df6f` |
| B80 status tip (IR) | ``02e801bde15fe7d2031a78d205d8c52a6ec27a69`` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B79 verified · B80 NO_READY_LEAF

Shared domain seeds + capability façades + `apps/cli` (B17 thin entry + B79 operator-CLI routes) + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` + heavy-dep `pilot` / `orchestration` / `estate` / `bind-assurance` + Assurance leaves through `research` (B70–B74) + Resilience maturity + risk-engine are **VERIFIED**. Tip at B79 IR: `71038ce` (edges **573** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**. **TX-DEP-006** remains **CLOSED**.

**B80 = NO_READY_LEAF (status only).** No further reversible extract under current exclusions (execution cutover-adjacent; dual-inventory merge deferred; rename deferred; shared→capabilities forbidden; discovery collectors deferred; multi-file `migration/assurance/` and Model A `migration/discovery/` remain deferred heavy packages requiring separate authorization).

### Façades + core-leaves milestone

**Effectively complete** for reversible capability/apps leaf extracts pending **full-platform verification** (CI / IR of platform behavior beyond transform leaf identity). Remaining deferred work is ranked below — not unilaterally started.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B79/B80 **573** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B79-001 | Shared domain + façades + apps/cli + RI + discovery + PQM through bind-assurance + Assurance through research + Resilience; B69/B80 status exhaustions | `VERIFIED` |
| TX-P3-RI … TX-P8-APP | Façades + core reversible leaves across tracks | `VERIFIED_WITH_LIMITATIONS` |
| TX-B80-001 | **NO_READY_LEAF** — status tip; façades+core-leaves effectively complete pending full-platform verification | `NO_READY_LEAF` |
| TX-DEP-006 | `cvr→migration` cleared by B62 — **CLOSED** | `CLOSED` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B78 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B79 | `71038ce` | **PASS** |

### B80 (this tip — status only — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B80** |
| Scope | **No extract.** Status ranking of remaining deferred work after B79. Exclusions: cutover-adjacent **execution**; dual-inventory merge (ADR 0002); rename; forbidden `shared→capabilities` (risk-posture); empty apps theater; working-CLI rewrite. |
| Verdict | **NO_READY_LEAF** |
| Milestone call | Façades + core reversible leaves **effectively complete** pending full-platform verification |

#### Remaining deferred ranking (authorize before extract)

| Rank | Item | Why deferred / not READY now |
|---|---|---|
| 1 | Full-platform verification | Confirm transform leaf identity + holds across CI / product demos — not an extract |
| 2 | `discovery/collectors/` | Explicitly deferred TX-P4-DISC collectors package |
| 3 | `migration/assurance/` (multi-file) | Heavy ASSURE containment package; behind B78 deferred deps — needs multi-file auth |
| 4 | Model A `migration/discovery/{scan,encrypted-data,…}` | Remaining Model A SoT; ADR 0002 dual-inventory sensitivity |
| 5 | `migration/readiness/run-demo.ts` | Large demo runner; execution-coupled; not a clean leaf |
| 6 | `migration/e2e/lifecycle.ts` | Lab harness; execution-coupled; not previously ranked READY |
| 7 | `migration/execution/` | **Cutover-adjacent — excluded** unless guidance-only auth |
| 8 | Shared `risk-posture` relocate | Forbidden `shared→capabilities` |
| 9 | Dual-inventory merge / product rename | Mandate deferred / final milestone only |

Holds unchanged. Update after Independent Review of B80 status tip.
