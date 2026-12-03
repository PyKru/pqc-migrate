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
| **Reviewed tip** | `d283b8a18314b3d4bb93c4001398f30509c23d71` |
| Prior IR tip | `457a596` → **REMEDIATION_REQUIRED** (B1); IR docs `e9b5d16` |
| B1 remediation | `8f96ff2` (+ operator count sync in tip) |
| Base | `39d057057bb434500bc169d350f1f140d3c224c0` — ancestor **confirmed** |
| Worker | `bc-6897f8ec` (implementer); IR did **not** author harness code |
| IW / remediation | Worker pack + store `internal/cri-collect-04/b1-remediation.md` (challenged; not self-acceptance) |
| Recorded | 2026-12-03T17:45Z (UTC) |
| **Verdict** | **VERIFIED** |
| **Merge gate** | **May proceed** subject to human merge policy — **IR did not merge** |

### Verdict rationale (one line)

Tip `d283b8a` closes prior **B1**: `passive-network` C3 now requires `contentFingerprint === sha256(fixture file bytes)` via `fingerprintSources`, forged valid 64-hex fails C3, all eight collectors remain covered with explicit unsupported exemptions, and all nine original mutation defect classes still fail — offline harness complete for this bounded deliverable.

---

## 1. Re-review delta (B1)

| Prior blocker | IR re-check at `d283b8a` |
|---|---|
| B1 — telemetry C3 format-only (64-hex) accepted forged fp | **Closed** — `telemetry-artifact-hash` path hashes `fingerprintSources` file bytes and requires a matching evidence `contentFingerprint` |
| Missing mutation for forged 64-hex on passive profile | **Closed** — suite case + IR ephemeral forge both `ok: false` with `/independent digest/i` |
| Misleading passive C3 “presence” exemption / docs | **Closed** — C3 exemption removed from passive adapter; matrix/implementation/mutation/operator synced; live C3 detail = independent fixture digests; `exempted ≠ true` |

---

## 2. Tip / scope gate

| Check | IR |
|---|---|
| Exact tip | `d283b8a18314b3d4bb93c4001398f30509c23d71` |
| Prior tip ancestor | `457a596` / `e9b5d16` **Yes** |
| New collector? | **No** |
| Network / creds / privileged deps | **None** in harness |
| Historical assurance meaning | **Unchanged** |
| Holds | CRI-00 · Phase 3 · BENCH-03/04 · no live API · no `CONTINUOUS_INGESTION_READY` / certification / SoftHSM-as-hardware |

---

## 3. Coverage & checks (unchanged positives)

| Collector | Mode | C3 independence |
|---|---|---|
| certificates / ssh / kubernetes-tls / tls-config | offline-live | file-bytes vs fixture |
| source-code / dependencies | offline-live | derived-string independent oracles |
| passive-network | offline-live | **telemetry file digest vs fingerprintSources (B1)** |
| tls-endpoint | shape-double | C2/C3/C7 explicit; live probe external (R1) |

Inventory: 8 registered ids · adapter each · every `unsupported` cell has written exemption — **confirmed**.

---

## 4. Mutation suite

| Defect | IR |
|---|---|
| provenance_swap, confidence_inflation, state_promotion, unstable_ids, fingerprint_mismatch (certs), key_leak, incomplete_as_complete, duplicates, budget_bypass | **All still FAIL as required** (re-probed) |
| Passive forged 64-hex C3 | **FAIL as required** (B1) |
| Baseline `none` / production registry intact | **PASS** |

---

## 5. Blocking findings

**None.** Prior B1 remediated and independently re-challenged.

---

## 6. Human-review register (non-blocking; not “resolved” as product claims)

| Id | Residual | Disposition |
|---|---|---|
| R1 | `tls-endpoint` live probe correctness | External/network — shape-double + `NO_TARGETS`; **not** claimed live-verified |
| R2 | `tls-endpoint` C1 blanket exempt while shape-double is deterministic (C8 still runs) | Prefer evaluate double for C1; non-blocking |
| R3 | `kubernetes-tls` universal C3 + dormant no-obs exemption | Hygiene; C1 gates empty sets |
| R4 | source/ssh/deps silent `FILE_TOO_LARGE` continue; C7 zero-obs escape | Collector honesty follow-up |
| R5 | Disposable fixture PEM in adapters | Lab-only; C6 surface refusal OK |

---

## 7. Tests / CI (IR host)

```text
npm run test:discovery:conformance
→ 2 files / 19 passed

Ephemeral IR re-probes (not landed):
- forged passive 64-hex → C3 ok=false
- live passive adapter C3 independent + no C3 exemption
- all 9 original mutation classes still fail
```

CI job `discovery-conformance` unchanged in role (offline); Security / gate jobs not weakened.

---

## 8. Bottom line

**VERIFIED** on tip `d283b8a18314b3d4bb93c4001398f30509c23d71`.

**Merge gate may proceed** under holds and the human-review register above. **IR did not merge** and did **not** author harness code.
