---
cursor:
  subagentId: "bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd"
---

# Phase 7 §7.3 — Scientific correctness review

| Field | Value |
|---|---|
| Task | **CRCR-60** / `CRI-ENGINEERING-01` Phase **7** |
| Reviewed tip | `5cec102608426cc6c99f4a3ebfd20e1d76a354d4` |
| Recorded | 2026-12-03T08:16Z (UTC) |
| Result | **PASS WITH LIMITATIONS** |

## Epistemic / inventory honesty

| Rule | Evidence |
|---|---|
| Discovered ≠ confirmed | Reconcile correspondences always `confirmationStatus=not_confirmed` even under Model A `confidence=confirmed` + Model B `DIRECTLY_OBSERVED` |
| Cross-model equivalence not asserted | `crossModelEquivalence=not_asserted` on all correspondences; `inventoryAssetIdsEqual` false across models |
| Absence ≠ deletion | Peer-unobserved rows `peerPresence=unobserved_in_peer_scan`, `deletionAsserted=false` |
| Trust not auto-elevated | Continuous ingest sources remain QUARANTINED; elevation requires explicit acknowledgment token |
| Freshness overlay ≠ scientific lifecycle | Ops freshness labels (`RECONCILIATION_FAILED` / `INCOMPLETE` / `UNKNOWN`) do not rewrite impact `RecordLifecycle` |
| Recommendation ≠ approval ≠ verified | Migration-assurance helpers hard-false; complete lab relationship ≠ prod cutover |

## Collector / evidence correctness

| Slice | IR |
|---|---|
| SSH Option A | File-byte `contentFingerprint` binds INV-CUST / provenance; host-key material fingerprint remains distinct; `filesystem_ssh` ≠ EvidenceProvenance `sourceKind` |
| Certificates vertical (prior) | Carry-forward Option A + INV-CUST (not reopened) |
| Multifile digests | Prove member-byte consistency for lab fixtures — **not** org authenticity (M2-03) |

## Scientific limitations (accepted)

1. Heuristic dual-inventory matching is candidate-only (D2-03).  
2. PARSED SSH / collector residual honesty limits from Phase 3 pack remain.  
3. No durable CVR multi-run RESOLVED closure set (M2-04).  
4. Digests / watermarks establish operational consistency, not external scientific peer review.
