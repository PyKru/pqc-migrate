# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B68 tip (IR) | `b7fe847a8dae428929b3a53d3c5b0f706c0cce7d` → **PASS** |
| B69 tip (IR) | `d28a18910653eb47a1b0c33d18f421db001d49bb` → **PASS** (NO_READY_LEAF status) |
| B70 implementation | `6e75b45d2cc72250c51ed30fbbd5629feff2b7b1` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B69 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` + Assurance leaves through `phase-3-authorization` + Resilience maturity + risk-engine leaves are **VERIFIED**. B69 status tip `d28a189` confirmed TX-P7-RES clean reversible leaves exhausted (IR **PASS**). Tip at B68 IR: `b7fe847` (edges **516** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**. **TX-DEP-006** remains **CLOSED**.

B70 continues **TX-P6-ASR** with the first authorized **multi-file** Assurance directory extract (`organizational-exposure`). Remaining multi-file ASR (`evidence-broker/`, `identity/`, `exposure/`, `research/`), heavy-dep PQM, and discovery collectors/ stay deferred. Shared `risk-posture` remains shared-domain SoT.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B69 **516** / B70 **520** (+4) | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B69-001 | Shared domain + façades + apps/cli + RI + discovery + PQM + Assurance through phase-3-authorization + Resilience maturity + risk-engine; B69 RES exhaustion status | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P6-ASR | PQM leaves through validation-suite; Assurance façade + leaves through phase-3-authorization; B70 starts multi-file ASR | `IN_PROGRESS` |
| TX-P7-RES | Resilience façade + maturity + risk-engine; **clean reversible leaves exhausted** (shared risk-posture stays shared SoT) | `VERIFIED_WITH_LIMITATIONS` |
| TX-B70-001 | First multi-file ASR directory extract: `cvr/organizational-exposure/` → `capabilities/assurance/organizational-exposure/` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-DEP-006 | `cvr→migration` cleared by B62 — **CLOSED** | `CLOSED` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B68 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B69 | `d28a189` | **PASS** (NO_READY_LEAF status) |

### B70 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B70** |
| Scope | TX-P6-ASR **first multi-file directory extract**: move `cvr/organizational-exposure/` SoT into `capabilities/assurance/organizational-exposure/`; leave compatibility barrel + deep-path re-exports at `cvr/organizational-exposure/`. Organizational asset matching only (technical scope ≠ organizational exposure). Same symbol identity before/after. Directory extract of one cohesive package — **not** a mass move. Does not weaken evidence isolation / identity / auth, rewrite verdicts, reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 product scope. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; inventing ACCEPTED_RISK owners; verdict rewrite / CVR weaken; other multi-file ASR packages (`evidence-broker/`, `identity/`, `exposure/`, `research/`); heavy-dep PQM; discovery collectors/; shared `risk-posture` relocation. |

Update after Independent Review of B70.
