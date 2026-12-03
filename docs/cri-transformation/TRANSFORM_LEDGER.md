# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only — **not performed**) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B79 tip (IR) | `71038ce68bfc23e94ff3b5877e25b1cb6f831002` → **PASS** |
| B80 status tip (IR) | `3067be58243cdaac3cf9b2c1b358011634ec7698` → **PASS** |
| B81 verification docs | `bc8a0157a726a0f1151fb113dd5833af8f80c16f` |
| B81 verification tip (IR) | `87f1f01c58e76ae3a9291e338b8e23a46bfe5b91` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/` · verification: store `internal/cri-transform-01-b81-verification.md`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred · **do not rename to cri**.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B80 verified · B81 full-platform verification PASS

Shared domain seeds + capability façades + `apps/cli` (B17 + B79) + RI / discovery / PQM (incl. heavy-dep through bind-assurance) / Assurance (through research) / Resilience leaves are **VERIFIED**. B80 **NO_READY_LEAF** **PASS**. Tip edges **573** / Phase-0 **352**. L-TX-B41-01 **CLOSED**. TX-DEP-006 **CLOSED**.

**B81 = full-platform verification PASS** (boundaries · full tests · honesty/holds · façade smoke · ledger milestone). Façades + core reversible leaves **effectively complete** under verification. Deferred heavy packages remain deferred (not opened). Product **not** renamed.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip **573** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B79-001 | Façades + core reversible leaves | `VERIFIED` |
| TX-B80-001 | NO_READY_LEAF status | `VERIFIED` |
| TX-B81-001 | Full-platform verification of B01–B79 façades + core leaves | `VERIFIED_PENDING_REVIEW` |
| TX-P3-RI … TX-P8-APP | Façades + core leaves + verification | `VERIFIED_WITH_LIMITATIONS` |
| TX-DEP-006 | `cvr→migration` = 0 — **CLOSED** | `CLOSED` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B79 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B80 | `3067be5` | **PASS** (NO_READY_LEAF) |

### B81 (this tip — verification — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B81** |
| Scope | Full-platform verification (no extract): boundaries scanner; `npm test`; cri-transform suite; honesty/hold locks; capability façade + apps/cli smoke; ledger milestone. |
| Result | Boundaries OK (573/352); tests **1177**/3 + cri-transform **321**; honesty/façade smoke PASS; rename **not** performed. |
| Out of scope | Extracts; rename to cri; opening deferred collectors / assurance multi-file / Model A discovery / execution; dual-inventory merge. |

Update after Independent Review of B81.

---

## Milestone — CRI-COLLECT-01 (certificates vertical) — VERIFIED_WITH_LIMITATIONS

| Field | Value |
|---|---|
| Mandate | **CRI-COLLECT-01** (collector engineering / evidence-provenance) |
| Slice | Certificates filesystem vertical only |
| Branch | `cursor/cri-collect-01-certificates-vertical-57b1` |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/46 |
| Base tip | `414582ed0ee41b73b61f0c89cf5311a47e8be009` |
| Phase 3 tip (IR) | `1b65642896d29c23518cf8a2454f1e82ee433c01` → Phase 3/4 **VERIFIED_WITH_LIMITATIONS** |
| **Accepted tip (final IR)** | `e507bbb85822036cd57e5ee07abebbe079c9b77a` |
| **Status** | **VERIFIED_WITH_LIMITATIONS** — Independent Review acceptance (store `docs/cri-collect-01/independent-review.md`, IR `bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd`, recorded 2026-12-03T06:18Z). **Not** IW self-verification. |
| Holds | Unchanged — EXTERNAL_HOLD · NOT_AUTHORIZED · no rename to cri · no Model A/B merge · no tls-endpoint/passive/cloud opened · INV-CUST remains CONFIRMED gate |

### Delivered

- Optional `DiscoveryEvidence.collectionSourceKind` + `sharedProvenance` (Option A) — disambiguated from `EvidenceProvenance.sourceKind`
- Certificates collector emits bridge; malformed candidates → `MALFORMED_CERT` partial
- `CollectorExecutionState` on `DiscoveryRunResult` (derived)
- CBOM additive provenance pointer properties (no MAC secrets)
- CLI `--collectors` for `discovery run`
- Tests: `tests/unit/discovery-engine/certificates-collect-01.test.ts` (incl. L2 provenance-without-receipts → UNKNOWN)
- Operator doc: `docs/discovery/certificates-collect-01-operator.md`
- Phase 5 path verification: store `docs/cri-collect-01/phase-5-path-verification.md`
- Final IW drafts + IR: store `implementation-report.md` · `known-limitations.md` · `independent-review.md`

### Accepted limitations (from final IR — non-blocking)

CL-06 CBOM first-bridged-only · one-vertical slice · collectors package not mass-extracted · holds deferred tracks · tip LOC metric drift noted in IR

### Out of scope (still deferred — do not start here)

tls-endpoint binding · passive-network mass work · cloud collectors · Model A merge · collectors mass-extract · rename · multi-file migration-assurance (next-assignment notes only in store `known-limitations.md`).
