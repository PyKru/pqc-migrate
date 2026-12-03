---
cursor:
  subagentId: "bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd"
---

# CRI-COLLECT-04 — Independent review (Phase G / conformance harness)

| Field | Value |
|---|---|
| Task | **CRCR-67** / `CRI-COLLECT-04` Phase **G** |
| Deliverable | Universal Discovery collector contract conformance harness (**no new collector**) |
| Role | **Independent Reviewer** (adversarial; **do not implement harness fixes**; **do not merge**) |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/55 |
| Branch | `cursor/cri-collect-04-conformance-5d57` |
| **Reviewed tip** | `457a5969836b1d8afd90f74f5e073e167a25cc8a` |
| Base | `39d057057bb434500bc169d350f1f140d3c224c0` — ancestor **confirmed** |
| Worker | `bc-6897f8ec` (implementer); IR did **not** author harness code |
| IW pack challenged | [`README.md`](./README.md) · [`baseline.md`](./baseline.md) · [`conformance-matrix.md`](./conformance-matrix.md) · [`implementation-report.md`](./implementation-report.md) · [`mutation-test-report.md`](./mutation-test-report.md) · [`operator.md`](./operator.md) · store `internal/cri-collect-04/implementer-handoff.md` |
| Recorded | 2026-12-03T17:42Z (UTC) |
| **Verdict** | **REMEDIATION_REQUIRED** |
| **Merge gate** | **Hold** until Worker remediates blockers below — **IR did not merge** |

### Verdict rationale (one line)

Tip `457a596` ships an offline C1–C9 harness covering all **8** registered collectors with explicit unsupported-cell exemptions and mutation doubles that fail as required — but **`passive-network` C3 is format-only (64-hex shape)** and **accepts a forged fingerprint** that does not match independently hashed fixture bytes, violating the normative C3 expectation that `contentFingerprint` match an independent digest of binding inputs.

---

## 1. Tip / scope gate

| Check | IR |
|---|---|
| Exact tip on branch at review start | `457a5969836b1d8afd90f74f5e073e167a25cc8a` |
| `39d0570` ancestor | **Yes** |
| New collector? | **No** — harness / adapters / docs / CI only |
| Diff scope | `discovery/conformance/**`, `docs/cri-collect-04/**`, conformance tests, `package.json` script, `ci.yml` job `discovery-conformance` |
| Historical assurance / evidence meaning | **Unchanged** (no assurance modules in delta) |
| Network / creds / privileged deps in harness | **None** observed |
| Holds | CRI-00 · Phase 3 · BENCH-03/04 · no live API · no `CONTINUOUS_INGESTION_READY` / certification / SoftHSM-as-hardware claims |

---

## 2. Coverage & exemption discipline

| Collector | Adapter mode | Obs in IR run | C1–C9 |
|---|---|---|---|
| certificates | offline-live | 1 | Evaluated (C3 file-bytes independent) |
| tls-endpoint | shape-double | 1 | C2/C3/C7 exempt (unsupported/collector-specific); **C1 also exempt** (see residual) |
| source-code | offline-live | 1 | C2 unsupported exempt; **C3 independently verified** (derived-string) |
| dependencies | offline-live | 1 | C2 unsupported exempt; **C3 independently verified** |
| ssh | offline-live | 2 | Evaluated |
| kubernetes-tls | offline-live | 1 | Evaluated (C3 file-bytes hit; exemption dormant) |
| tls-config | offline-live | 1 | Evaluated |
| passive-network | offline-live | 9 | C2 unsupported exempt; **C3 format-only — BLOCKER** |

Inventory test enforces: registry == documented 8 ids; adapter per id; **every `unsupported` cell has a written exemption** (no silent unsupported skip). **Confirmed.**

---

## 3. Mutation suite

| Defect | Targeted check | IR |
|---|---|---|
| provenance_swap | C2 | **FAIL as required** |
| confidence_inflation | C5 | **FAIL as required** |
| state_promotion | C4 | **FAIL as required** |
| unstable_ids | C1 | **FAIL as required** |
| fingerprint_mismatch | C3 | **FAIL as required** (certificates / file-bytes path) |
| key_leak | C6 | **FAIL as required** |
| incomplete_as_complete | C9 | **FAIL as required** |
| duplicates | C8 | **FAIL as required** |
| budget_bypass | C7 | **FAIL as required** |
| Baseline `none` | C2/C5/C6 | **PASS** |
| Production registry not replaced | — | **PASS** (`certificates` offline-live; `tls-endpoint` shape-double) |

All nine required defect classes are present and detected **on the doubles/profiles exercised**. Gap: the same `fingerprint_mismatch` class is **not** caught by passive-network’s C3 path (see §5).

---

## 4. Independence / circularity

| Claim | IR |
|---|---|
| Expected behavior from contracts + independent fixtures, not golden collector dumps | **Mostly true** for file-bytes / derived-string collectors |
| C1/C8 compare two collects (determinism), not hardcoded observationIds | **OK** |
| C3 certificates/ssh/k8s/tls-config | Independent `fingerprintBytes(readFileSync(...))` |
| C3 source-code / dependencies | Independent truncated-text / `file:name` digests — **verified in IR run** (exemptions listed in IW do **not** short-circuit these paths) |
| C3 passive-network | **Fails independence** — accepts any 64-hex `contentFingerprint` without comparing to fixture file / binding digest |
| C5 ceilings | Adapter `BAND_PEAK` mirrors `BAND_TABLE` ordinals (copy-time); not derived from collect output |

---

## 5. Blocking findings (Worker `bc-6897f8ec`)

### B1 — `passive-network` C3 must use an independent digest oracle

**Normative C3:** `contentFingerprint` matches an independently computed digest of fixture bytes / binding inputs.

**Observed:** `checkC3EvidenceIntegrity` for `fingerprintMode: "telemetry-artifact-hash"` only asserts `/^[0-9a-f]{64}$/`. Fixture `fingerprintSources` for `ssl.jsonl` are prepared but unused.

**IR adversarial proof (ephemeral; not landed):** forged observation with `contentFingerprint = sha256("totally-wrong-bytes")` (valid 64-hex, ≠ file digest) → C3 returned `ok: true`, detail `telemetry artifact hashes present (64-hex)`.

**Required remediation:**

1. Independently hash fixture binding inputs (at minimum `fingerprintSources[].absolutePath` file bytes, matching how Zeek adapters set `sourceArtifactHash`), and require at least one evidence row’s `contentFingerprint` to equal that digest when observations emit.
2. Add a mutation (or extend fingerprint_mismatch) proving wrong 64-hex **fails** C3 under the passive-network profile.
3. Update matrix/operator/mutation docs so collector-specific C3 is not described as “presence only” if the contract claims digest binding.

Until B1 lands, **merge gate holds**.

---

## 6. Non-blocking residuals / human-review register

| Id | Residual | Disposition |
|---|---|---|
| R1 | `tls-endpoint` live probe is an external/network dependency | **Human-review register** — shape-double + `NO_TARGETS` + explicit C2/C3/C7 exemptions are appropriate; **not** claimed resolved as live correctness |
| R2 | `tls-endpoint` C1 is blanket-exempt even though shape-double is deterministic (C8 still evaluates idempotency) | Prefer collector-specific **evaluation** of the double for C1; non-blocking vs B1 |
| R3 | `kubernetes-tls` C3 matrix cell is **universal** but adapter carries a no-observation exemption | Dormant in IR run (obs≥1 + independent file-bytes); C1 fails on empty id sets — hygiene |
| R4 | source-code / ssh / dependencies silently `continue` on `FILE_TOO_LARGE` without failure rows; C7 accepts zero-obs | Harness matches current collectors; stronger FILE_TOO_LARGE signal is a collector honesty follow-up, not a silent unsupported bypass |
| R5 | IW lists source-code/dependencies C3 as “exemptions” while harness still independently verifies | Docs overstate skip; harness stronger than IW prose |
| R6 | Disposable `FIXTURE_PRIVATE_KEY_PEM` in adapters | Lab-only; C6 refuses PEM on observation surfaces — OK |

---

## 7. Tests / CI (IR host)

```text
npm run test:discovery:conformance
→ 2 files / 18 passed

Ephemeral IR probes:
- Per-collector findings dump (8/8 adapters passed harness as written)
- passive-network forged fingerprint → C3 incorrectly ok (B1)
```

CI: `.github/workflows/ci.yml` job `discovery-conformance` runs the same script offline; Security / gate jobs not weakened.

---

## 8. Challenge of IW packaging

| IW claim | IR |
|---|---|
| 8 collectors covered; no new collector | **Confirmed** |
| Unsupported cells need explicit exemptions | **Confirmed** (inventory test) |
| Mutation defects all fail harness | **Confirmed** on doubles |
| No network/creds in suite | **Confirmed** |
| C3 independent for all applicable collectors | **Rejected** for passive-network (B1) |
| IR reserved for Independent Reviewer | **Honored** — Worker left `independent-review.md` unset |

---

## 9. Holds (unchanged)

CRI-00 **EXTERNAL_HOLD** · Phase 3 / BENCH-03/04 **NOT_AUTHORIZED** · no live K8s/cloud API · no Model A/B merge · no historical verdict rewrite · never `CONTINUOUS_INGESTION_READY` / certification · SoftHSM ≠ hardware · CodeQL dashboard alerts not claimed cleared from green CI.

---

## 10. Bottom line

**REMEDIATION_REQUIRED** on tip `457a5969836b1d8afd90f74f5e073e167a25cc8a`.

Hand back to Worker **`bc-6897f8ec`** via Coordinator for **B1** (passive-network independent C3 oracle + mutation proof). **Merge gate: hold.** **IR did not merge** and did **not** author harness fixes.
