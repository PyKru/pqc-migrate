---
cursor:
  subagentId: "bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd"
---

# CRI-COLLECT-02 — Independent re-review (Phase 3 after R1–R3)

| Field | Value |
|---|---|
| Task | **CRCR-60** / `CRI-ENGINEERING-01` Phase **3** re-IR |
| Prior IR | [`independent-review.md`](./independent-review.md) → **REMEDIATION_REQUIRED** @ `2c5ad95` |
| **Reviewed tip** | `81891abecf6deca2e7d9b910fec47d6fa95ad7fa` |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/49 (**draft**) |
| Lineage | `2c5ad95` → **`81891ab`** (R1–R3 remediation) |
| Recorded | 2026-12-03T07:45Z (UTC) |
| **Verdict** | **VERIFIED_WITH_LIMITATIONS** |
| **Phase 4 Model A** | **AUTHORIZED** under §5 |

### Verdict rationale (one line)

Tip `81891ab` independently clears prior R1–R3 blockers: ssh-host-key `contentFingerprint` now equals raw file / INV-CUST / provenance digests, matching receipts yield `CONFIRMED_AFFECTED`, and forced `filesystem_ssh` provenance `sourceKind` throws — residual limitations are by-design honesty (PARSED, CBOM first-bridged, one vertical), not open remediations.

---

## 1. Tip / delta gate

| Check | IR |
|---|---|
| Origin PR #49 `head` | `81891abecf6deca2e7d9b910fec47d6fa95ad7fa` (**exact**) |
| Delta vs `2c5ad95` | `discovery/collectors/ssh.ts` fingerprint bind · SSH unit expansions · docs honesty notes · landed prior IR copy |
| Passive / Model A / SoftHSM / tls / cloud | **Not opened** in remediation diff |
| Boundaries | **584** / unexpected **[]** · TX-DEP-006 **0** |
| SSH unit file | **9/9** passed |

---

## 2. Re-challenge of prior blocking findings

### R1 — host-key file-byte fingerprint vs INV-CUST — **PASS**

Independent live probe (not IW narrative):

| Asset | `contentFingerprint` == file sha256 == receipt `contentSha256` == provenance digest | Notes |
|---|---|---|
| ssh-host-key (×2 lab) | **Yes** | `publicKeyFingerprint` remains distinct (key material identity) |
| ssh-config | **Yes** (unchanged good path) | |

Collector now sets `contentFingerprint: fingerprintBytes(text)` (raw file text bytes) for host keys; key material identity stays on `publicKeyFingerprint`.

### R2 — positive INV-CUST → CONFIRMED — **PASS**

| Path | IR |
|---|---|
| Provenance **without** receipts | `UNKNOWN` · `trusted: false` |
| Same asset **with** `inventoryCustodyReceipts` | **`CONFIRMED_AFFECTED`** · `trusted: true` |

Unit `R2: INV-CUST gate — without receipts UNKNOWN; with matching receipts CONFIRMED` also green.

### R3 — sourceKind throw — **PASS**

Forced `provenanceSourceKind: "filesystem_ssh"` → **throws** matching `/filesystem_ssh/`. Unit asserts throw.

### Prior PASSes retained (spot)

`PARSED_FROM_CONFIGURATION` only · kinds distinct · certification false · passive-network untouched · no SoftHSM-as-hardware claims in SSH slice.

---

## 3. Disposition of prior remediations

| ID | Prior | Re-IR |
|---|---|---|
| R1 fingerprint/file bind | Blocking | **Closed** |
| R2 INV-CUST positive unit / path | Blocking | **Closed** |
| R3 forced sourceKind throw unit | Low | **Closed** |

---

## 4. Limitations (accepted — WITH_LIMITATIONS)

1. SSH observation kind remains **`PARSED_FROM_CONFIGURATION`** (weaker than certificates `DIRECTLY_OBSERVED`) — by design.  
2. CBOM still first-bridged-evidence-row props (COLLECT-01 CL-06).  
3. One vertical only; tls-endpoint / passive / cloud / Model A merge not in this slice.  
4. Holds unchanged: CRI-00 EXTERNAL_HOLD · product Phase 3 / BENCH expansion **NOT_AUTHORIZED** · no rename · no prod crypto · never emit `CONTINUOUS_INGESTION_READY`.

No new blocking findings on tip `81891ab`.

---

## 5. Phase 4 (Discovery Model A) authorization

**AUTHORIZED** — coordinator may dispatch Phase 4 Model A **only** under:

1. Tip lineage includes **`81891ab`** (or successor preserving R1–R3 binds).  
2. Preserve most-restrictive holds (product Phase 3 / BENCH expansion **NOT_AUTHORIZED**; CRI-00; FORBIDDEN auto-replace; hard-false; no rename).  
3. Do not reintroduce key-material-only `contentFingerprint` for file-bound SSH provenance.  
4. Model A work must not silently merge dual inventories (ADR 0002) without its own contract/IR.  
5. **IR did not implement Phase 4 and did not merge.**

---

## 6. Bottom line

**VERIFIED_WITH_LIMITATIONS** on tip `81891abecf6deca2e7d9b910fec47d6fa95ad7fa`.

Prior Phase 3 **REMEDIATION_REQUIRED** @ `2c5ad95` is **cleared** by independent re-challenge. **Phase 4 Model A is AUTHORIZED** under §5.

This file is the authoritative Phase 3 **re-IR** acceptance signal; the original [`independent-review.md`](./independent-review.md) remains the historical REMEDIATION_REQUIRED record for `2c5ad95`.
