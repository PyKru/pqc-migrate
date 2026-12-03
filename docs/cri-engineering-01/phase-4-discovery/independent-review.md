---
cursor:
  subagentId: "bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd"
---

# CRI-DISCOVERY-02 — Independent review (Phase 4)

| Field | Value |
|---|---|
| Task | **CRCR-60** / `CRI-ENGINEERING-01` Phase **4** |
| Slice | **CRI-DISCOVERY-02** Model A integration (reconcile **without** merge) |
| Role | **Independent Reviewer** (adversarial; **do not implement Phase 5**) |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/49 (**draft**) |
| Branch | `engineering/cri-integrated-platform-evolution` |
| **Reviewed tip** | `f1621d0eff74dfcf191a4bf097a274a5b9354cfc` |
| Parent | `81891ab` (Phase 3 re-IR **VERIFIED_WITH_LIMITATIONS**) |
| IW pack challenged | [`dual-inventory-inspection.md`](./dual-inventory-inspection.md) · [`reconcile-contract.md`](./reconcile-contract.md) · [`implementation-report.md`](./implementation-report.md) · [`known-limitations.md`](./known-limitations.md) |
| Freeze | `CRI_DISCOVERY_02_MODEL_A_INTEGRATION` |
| Recorded | 2026-12-03T07:52Z (UTC) |
| **Verdict** | **VERIFIED_WITH_LIMITATIONS** |
| **Phase 5 multi-file migration-assurance** | **AUTHORIZED** under §6 |

### Verdict rationale (one line)

Tip `f1621d0` adds a shared-domain reconcile-without-merge report that independently keeps dual inventories unmerged, peer absence non-deleting, correspondences `crossModelEquivalence=not_asserted` / `confirmationStatus=not_confirmed`, SoT ownership on `shared/domain/assets/`, and Phase 3 SSH fingerprint/INV-CUST remediations intact — residual limitations are heuristic incompleteness and missing CLI/UI, not honesty failures.

---

## 1. Tip / scope gate

| Check | IR |
|---|---|
| Origin PR #49 `head` | `f1621d0eff74dfcf191a4bf097a274a5b9354cfc` (**exact**) |
| Draft | **Yes** |
| Core code | `shared/domain/assets/inventory-reconciliation.ts` (+ exports) · façade re-exports · ADR 0002 amendment · boundaries SHARED_DOMAIN_SOT · unit tests · phase-4 docs |
| SSH collector / provenance | **Untouched** (`git diff 81891ab..f1621d0` has no `ssh.ts` / `ssh-provenance.ts`) |
| Boundaries | **590** edges · unexpected **[]** · missingSot **[]** · sharedDomainSot **84** · TX-DEP-006 **0** |
| Focused tests | reconcile **7/7** · SSH COLLECT-02 **9/9** · health Semgrep **3/3** |

---

## 2. Adversarial challenge matrix

### 2.1 Models not silently merged — **PASS**

| Probe | IR |
|---|---|
| `mergesDualInventory` | Always **`false`** |
| Merged `assets` SoT field | **Absent**; `assertReconcileHonesty` **throws** if `"assets" in report` |
| Forged `mergesDualInventory: true` | Honesty assert **throws** |
| `refuseCrossModelMerge` | Still **throws** (ADR 0002) |
| Same-string ids across models | Conflict + rejected correspondence; `inventoryAssetIdsEqual` **false** |

### 2.2 Absence ≠ deletion — **PASS**

Peer-unobserved rows use `peerPresence: "unobserved_in_peer_scan"` and `deletionAsserted: false` with explicit reasons. Honesty assert rejects any other presence/deletion encoding.

### 2.3 Discovered ≠ confirmed — **PASS**

Even with Model A `confidence: "confirmed"` and Model B `DIRECTLY_OBSERVED`, correspondences keep `confirmationStatus: "not_confirmed"` and reasons documenting that those fields do not authorize cross-model confirmation. Forged `"confirmed"` fails honesty assert.

### 2.4 `crossModelEquivalence = not_asserted` — **PASS**

All correspondences (candidate / rejected / insufficient) hard-code `"not_asserted"`; forged `"asserted"` fails honesty assert.

### 2.5 SoT ownership explicit — **PASS**

| Surface | IR |
|---|---|
| Implementation SoT | `shared/domain/assets/inventory-reconciliation.ts` |
| Registry | `SHARED_DOMAIN_SOT` entry `inventory-reconciliation-without-merge` |
| Façades | Discovery + PQM re-export **same function identity** as shared SoT |
| Duck-typed inputs | No estate/CBOM type import into shared contract |
| ADR 0002 | Amendment documents reconcile-without-merge; does **not** authorize type unification |

### 2.6 Phase 3 SSH remediations intact — **PASS**

Independent live probe on tip:

| Check | Result |
|---|---|
| Host-key `contentFingerprint` == file sha256 == INV-CUST receipt == provenance digest | **Yes** |
| `publicKeyFingerprint` distinct from file bind | **Yes** |
| Without receipts → `UNKNOWN` | **Yes** |
| With receipts → `CONFIRMED_AFFECTED` | **Yes** |

---

## 3. Findings

### Blocking
**None.**

### Limitations (accepted — WITH_LIMITATIONS)

1. **D2-03** Heuristic basename/path + algorithm folding is weak — candidates only; never equivalence.  
2. **D2-05** No durable store / operator CLI / UI for reconcile reports yet.  
3. Dual SoTs remain by design (ADR 0002); this phase correctly refuses unification.  
4. IW suite claim **1205**/3/199 not fully re-run this IR session; focused suites + boundaries + adversarial runtime probes green (recommend IW/CI keep full suite on the tip).

---

## 4. Challenge of IW packaging

| IW claim | IR |
|---|---|
| Reconcile without merge / honesty locks | **Confirmed** under adversarial probes |
| SSH R1–R3 preserved | **Confirmed** |
| No Phase 5 started | **Confirmed** (diff scope) |
| Self-PENDING for IR | Appropriate — this file is acceptance |

---

## 5. Holds (unchanged — carry forward)

CRI-00 **EXTERNAL_HOLD** · product Phase 3 / BENCH-03/04 expansion **NOT_AUTHORIZED** · FORBIDDEN auto-replace · no rename · no prod crypto · never emit `CONTINUOUS_INGESTION_READY` · hard-false façade locks.

---

## 6. Phase 5 (CRI-MIGRATION-02 multi-file migration-assurance) authorization

**AUTHORIZED** — coordinator may dispatch Phase 5 **only** under:

1. Tip lineage includes **`f1621d0`** (or successor preserving reconcile honesty + SSH R1–R3).  
2. Do **not** introduce silent dual-inventory merge or flip `crossModelEquivalence` / `confirmationStatus`.  
3. Preserve most-restrictive product holds listed in §5.  
4. Multi-file migration-assurance must not weaken INV-CUST / hard-false / SoftHSM honesty.  
5. **IR did not implement Phase 5 and did not merge.**

---

## 7. Bottom line

**VERIFIED_WITH_LIMITATIONS** on tip `f1621d0eff74dfcf191a4bf097a274a5b9354cfc`.

CRI-DISCOVERY-02 Model A integration survives independent challenge: reconcile-without-merge honesty holds, SoT ownership is explicit, and Phase 3 SSH remediations remain intact. **Phase 5 multi-file migration-assurance is AUTHORIZED** under §6.
