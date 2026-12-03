---
cursor:
  subagentId: "bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd"
---

# CRI-COLLECT-04A — Independent review (Phase G / harness hardening)

| Field | Value |
|---|---|
| Task | **CRCR-69** / `CRI-COLLECT-04A` Phase **G** |
| Deliverable | Close COLLECT-04 IR residuals **R2–R5** + expand **C6**; **no new collector** |
| Role | **Independent Reviewer** (adversarial; **do not implement fixes**; **do not merge**) |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/57 |
| Branch | `cursor/cri-collect-04a-harness-ff07` |
| **Reviewed tip** | `5e4bd4d23d9893a8b46bc0e869f69832181bb4d4` |
| Baseline | `cec26d4` — ancestor **confirmed** |
| COLLECT-04 ancestor | `d283b8a` — ancestor **confirmed** |
| Worker | implementer (04A); IR did **not** author harness/collector code |
| IW pack | [`README.md`](./README.md) · [`remediation-delta.md`](./remediation-delta.md) · [`test-results.md`](./test-results.md) |
| Recorded | 2026-12-03T21:46Z (UTC) |
| **Verdict** | **VERIFIED** |
| **Merge gate** | **May proceed** subject to human merge policy — **IR did not merge** |

### Verdict rationale (one line)

Tip `5e4bd4d` closes R2–R5 as claimed (deterministic tls-endpoint C1 without exemption; k8s C3 positive+negative with no dormant exemption; FILE_TOO_LARGE honesty + silent zero-obs fails C7; try/finally temp cleanup with visible `cleanupError`), expands C6 canaries across metadata/failures/reasons/reports/logs+exceptions, preserves all nine original mutants and passive forged-fingerprint rejection, and correctly leaves **R1 EXTERNAL**.

---

## 1. Tip / scope gate

| Check | IR |
|---|---|
| Exact tip | `5e4bd4d23d9893a8b46bc0e869f69832181bb4d4` |
| `cec26d4` / `d283b8a` ancestors | **Yes** |
| New collector? | **No** |
| Collector honesty delta | source-code / ssh / dependencies emit `FILE_TOO_LARGE` partial (R4) — in scope per 04A README |
| Live TLS / K8s / cloud in harness | **Absent** (shape-double / filesystem only) |
| Historical assurance meaning | **Unchanged** |
| Holds | CRI-00 · Phase 3 · BENCH-03/04 · no `CONTINUOUS_INGESTION_READY` / certification / SoftHSM-as-hardware |

---

## 2. Residual challenges

| Id | Claim | IR |
|---|---|---|
| **R2** | C1 exemption removed; shape-double C1 evaluated; unstable fails; no live TLS | **Closed** — adapter has no C1 exemption; live run C1 `ok` + not exempted; unstable id pair fails C1; `mode=shape-double` |
| **R3** | k8s C3 no dormant exemption; positive byte bind; empty evidence fails | **Closed** — `exemptions: []`; positive obs + file-bytes C3; empty evidence `ok: false` |
| **R4** | Silent oversized → fail C7; FILE_TOO_LARGE on source/ssh/deps | **Closed** — C7 requires `FILE_TOO_LARGE`+partial/skipped+message; silent zero-obs fails; collectors emit codes; harness C7 details match |
| **R5** | try/finally cleanup; safe prefix; `cleanupError` fails run | **Closed** — `assertSafeTempRoot` + finally cleanup; successful runs have no `cleanupError`; unsafe paths refused |
| **C6** | log/error/artifact (report) secret-leak canaries | **Closed** — `c6LeakCanary` surfaces metadata / failure_message / classification_reason / serialized_report / exception_text (logs+exceptions) all fail C6 |
| **9 mutants** | Still fail | **Confirmed** (re-probed) |
| **Passive forge** | Still rejected | **Confirmed** |
| **R1** | Remains EXTERNAL | **Confirmed** — not closed; shape-double + C2/C3/C7 exemptions; no live probe claim |

---

## 3. Blocking findings

**None.**

---

## 4. Human-review register (non-blocking)

| Id | Residual | Disposition |
|---|---|---|
| **R1** | Live `tls-endpoint` probe correctness | **EXTERNAL** — not in this deliverable; do not treat shape-double as live verification |
| H1 | No dedicated mutation that forces `cleanupError` path | Code path exists (`passed=false` when cleanup fails); residual hygiene only |

---

## 5. Tests (IR host)

```text
npm run test:discovery:conformance
→ 2 files / 26 passed

npm run test:discovery
→ 18 files / 147 passed

Ephemeral IR adversarial probes (not landed) → 7/7
  R2/R3/R4/R5, C6 canaries, 9 mutants + passive forge, R1 EXTERNAL
```

CI job `discovery-conformance` role unchanged (offline).

---

## 6. Bottom line

**VERIFIED** on tip `5e4bd4d23d9893a8b46bc0e869f69832181bb4d4`.

**Merge gate may proceed** under holds with **R1 remaining EXTERNAL**. **IR did not merge** and did **not** author implementation fixes.
