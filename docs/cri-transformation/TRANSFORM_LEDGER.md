# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B69 tip (IR) | `d28a18910653eb47a1b0c33d18f421db001d49bb` → **PASS** (NO_READY_LEAF status) |
| B70 tip (IR) | `088d4c7c915a7156c018eb25755183fc0d4fdea8` → **PASS** |
| B70 implementation | `6e75b45d2cc72250c51ed30fbbd5629feff2b7b1` |
| B71 implementation | `7fa21798fbe1d4626d40210bc6aaa33dfcf8705b` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B70 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` + Assurance leaves through `phase-3-authorization` + Resilience maturity + risk-engine + first multi-file ASR (`organizational-exposure`) are **VERIFIED**. Tip at B70 IR: `088d4c7` (edges **520** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**. **TX-DEP-006** remains **CLOSED**. TX-P7-RES clean reversible leaves remain exhausted.

B71 continues **TX-P6-ASR** multi-file directory extracts with the next smallest named deferred package (`evidence-broker`). Remaining multi-file ASR (`identity/`, `exposure/`, `research/`), heavy-dep PQM, and discovery collectors/ stay deferred. Shared `risk-posture` remains shared-domain SoT.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B70 **520** / B71 **525** (+5) | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B70-001 | Shared domain + façades + apps/cli + RI + discovery + PQM + Assurance through organizational-exposure + Resilience; B69 RES exhaustion status | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P6-ASR | PQM leaves through validation-suite; Assurance façade + leaves + B70–B71 multi-file directory extracts | `IN_PROGRESS` |
| TX-P7-RES | Resilience façade + maturity + risk-engine; **clean reversible leaves exhausted** (shared risk-posture stays shared SoT) | `VERIFIED_WITH_LIMITATIONS` |
| TX-B71-001 | Second multi-file ASR directory extract: `cvr/evidence-broker/` → `capabilities/assurance/evidence-broker/` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-DEP-006 | `cvr→migration` cleared by B62 — **CLOSED** | `CLOSED` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B69 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B70 | `088d4c7` | **PASS** |

### B71 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B71** |
| Scope | TX-P6-ASR **second multi-file directory extract**: move `cvr/evidence-broker/` SoT into `capabilities/assurance/evidence-broker/`; leave compatibility barrel + deep-path re-exports at `cvr/evidence-broker/`. Evidence Storage Broker (IPC auth + content-addressed custody) only — preserves evidence isolation; does not rewrite verdicts, reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 product scope. Same symbol identity before/after. Cohesive directory extract — **not** a mass move. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; inventing ACCEPTED_RISK owners; verdict rewrite / CVR weaken; remaining multi-file ASR (`identity/`, `exposure/`, `research/`); heavy-dep PQM; discovery collectors/; shared `risk-posture` relocation. |

Update after Independent Review of B71.
