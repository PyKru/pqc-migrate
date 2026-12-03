---
cursor:
  subagentId: "bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd"
---

# CRI-COLLECT-05 — Independent review (Phase J / CBOM aggregation)

| Field | Value |
|---|---|
| Task | **CRCR-71** / `CRI-COLLECT-05` Phase **J** |
| Deliverable | Multi-observation CBOM aggregation — close **CL-06** / **K2-06** |
| Role | **Independent Reviewer** (adversarial; **do not implement fixes**; **do not merge**) |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/59 |
| Branch | `cursor/cri-collect-05-cbom-aggregation-c480` |
| **Reviewed tip** | `38a6a191e56bca39170c62e70756f7d19f65b1b5` |
| Baseline | `6bb22eafd0a537429f4f763e13d087411e44833f` — ancestor **confirmed** |
| Worker | `bc-ee542a56` (implementer); IR did **not** author product code |
| IW pack | [`README`](./README.md) · [`baseline`](./baseline.md) · [`aggregation-contract`](./aggregation-contract.md) · [`implementation-report`](./implementation-report.md) · [`adversarial-test-report`](./adversarial-test-report.md) · [`operator`](./operator.md) · store `sot-disposition.md` + `internal/cri-collect-05-handoff.md` |
| Recorded | 2026-12-03T22:15Z (UTC) |
| **Verdict** | **VERIFIED** |
| **Merge gate** | **May proceed** subject to human merge policy — **IR did not merge** |

### Verdict rationale (one line)

Tip `38a6a19` removes the first-bridged-only `break` / asset-level `Math.max` confidence path and emits indexed `pqcmigrate:evidence.{i}.*` for **all** rows (fixture **12** slots / **5** collectors / **11** bridged + unbridged retained), with schema-valid CycloneDX 1.6 export, evidence-backed relationships only, and no Model A/B merge or historical verdict rewrite.

---

## 1. Tip / scope gate

| Check | IR |
|---|---|
| Exact tip at review start | `38a6a191e56bca39170c62e70756f7d19f65b1b5` |
| `6bb22ea` ancestor | **Yes** |
| Nature | Bridge aggregation + CLI preserve flags + limitation dispositions — **no new collector** |
| Schema bump | **None** (1.6 namespaced properties) |
| Holds | CRI-00 · Phase 3 · BENCH-03/04 · no live API · no `CONTINUOUS_INGESTION_READY` / SoftHSM-as-hardware |

---

## 2. CL-06 / challenge matrix

| Challenge | IR |
|---|---|
| First-row stop gone | **Confirmed** — `orderEvidenceRows` + `emitEvidenceProperties` for every row; no `break`/`Math.max` in bridge |
| ≥10 obs / multi-collector | **Confirmed** — fixture **12** slots across **certificates, ssh, kubernetes-tls, tls-config, source-code**; all `evidence.{i}.collectorId` present |
| Silent omission / unbridged | **Confirmed** — `bridged=false` retained; no invented trustClass |
| Asset vs evidence vs observation | **Confirmed** — `bom-ref` asset; indexed evidence slots; `observationIds` + best-effort per-slot `observationId` |
| Provenance preserved | **Confirmed** — per-slot provenance id / sourceKind / trustClass / digest verbatim |
| Dedupe ≠ collapse distinct assets | **Confirmed** — one component per assetId; ghost `relatedAssetIds` not emitted |
| False relationships | **Confirmed** — tls-config does not invent dependsOn onto certificates; only `relatedAssetIds` + signature refs |
| Determinism / idempotency | **Confirmed** on **identical inventory**; evidence sort independent of insert order for slot content |
| Schema validation | **Confirmed** — official 1.6 validate ok on adversarial fixture + lab E2E |
| CLI consumers | **Confirmed** — `--preserve-evidence` default; `--no-preserve-evidence` refused; `cbom from-inventory` |
| No confidence elevation | **Confirmed** — `confidencePolicy=per-evidence-only`; conflicting bands retained; no asset `pqcmigrate:confidence` |
| Quarantined ≠ trusted | **Confirmed** — unbridged has no trustClass props |
| No Model A/B merge | **Confirmed** — ADR 0002 / `refuseCrossModelMerge` tests still green |
| No historical verdict rewrite | **Confirmed** — limitation rows mark CL-06/K2-06/K3-07 **Closed by COLLECT-05**; no assurance verdict files rewritten |

### Adversarial attempts (IR ephemeral)

Missing/silent first-row omission, ghost related ids, static→runtime edges, conflicting bands, schema — **fail closed / behave as contracted**. A probe that reversed evidence **and** regenerated parallel `observationIds`/`discoverySources` produced a different BOM: that changes inventory semantics, not export non-determinism on the same inventory (contract §3 / Worker suite).

---

## 3. Blocking findings

**None.**

---

## 4. Non-blocking residuals

| Id | Residual | Disposition |
|---|---|---|
| H1 | Per-slot `observationId` is best-effort parallel-array alignment | Documented in contract; content digests/provenance are sort-stable |
| H2 | Asset-level `discoverySources` join order follows inventory as-is | Same-inventory idempotent; not a CL-06 reopen |
| H3 | Worker “64 tests” vs IR suite+relatives **60** | Count hygiene; all IR-run suites green |

---

## 5. Tests (IR host)

```text
npx vitest run tests/unit/discovery-engine/cri-collect-05-cbom-aggregation.test.ts \
  tests/unit/discovery-engine/certificates-collect-01.test.ts \
  tests/unit/discovery-engine/ssh-collect-02.test.ts \
  tests/unit/discovery-engine/k8s-tls-collect-02.test.ts \
  tests/unit/discovery-engine/tls-config-collect-03.test.ts \
  tests/unit/interop/cbom-schema.test.ts
→ 6 files / 60 passed

npx vitest run tests/unit/cri-transform/inventory-reconciliation.test.ts
→ refuseCrossModelMerge still locked

Ephemeral IR adversarial probes → CL-06 / relationships / provenance / schema PASS
  (determinism probe caveat documented above; not a product FAIL)
```

---

## 6. Bottom line

**VERIFIED** on tip `38a6a191e56bca39170c62e70756f7d19f65b1b5`.

**CL-06 / K2-06** genuinely closed at the discovery CBOM bridge. **Merge gate may proceed** under holds. **IR did not merge** and did **not** author implementation fixes.
