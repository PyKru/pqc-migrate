---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# Phase 7 — Review charter (for Independent Reviewer)

## Mission

Adversarially challenge the **entire** CRI-ENGINEERING-01 integrated tip as one platform package — not a new implementation slice. Confirm cross-slice honesty holds still compose; issue the only authoritative platform verdict.

## Tip lineage to pin

| Freeze | Tip (short) | Prior IR |
|---|---|---|
| Base #48 | `d8fc6fc` | — |
| CRI_HEALTH_01 | `5c7fe94` | Phase 1 VERIFIED_WITH_LIMITATIONS |
| CRI_BASELINE_01 | `067d684` | Phase 2 VERIFIED_WITH_LIMITATIONS |
| CRI_COLLECT_02 | `2c5ad95` → remediation `81891ab` | Phase 3 REMEDIATION then re-IR VERIFIED_WITH_LIMITATIONS |
| CRI_DISCOVERY_02 | `f1621d0` | Phase 4 VERIFIED_WITH_LIMITATIONS |
| CRI_MIGRATION_02 | `90dd403` | Phase 5 VERIFIED_WITH_LIMITATIONS |
| CRI_OPS_02 | `52f998f` | Phase 6 VERIFIED_WITH_LIMITATIONS |
| Platform IR tip | `5cec102` (docs on OPS_02 `52f998f`) | Phase 7 **VERIFIED_WITH_LIMITATIONS** |

## Mandatory challenge themes

1. **SSH / INV-CUST** — host-key file-byte fingerprint; receipts → CONFIRMED; `filesystem_ssh` throw; remediations intact.  
2. **Dual-inventory** — reconcile-without-merge; absence≠deletion; discovered≠confirmed; `crossModelEquivalence=not_asserted`.  
3. **Multifile migration-assurance** — incomplete/tamper fail-closed; recommendation≠approval; plan≠execution; approval≠verified; no prod migrate.  
4. **Ops continuous reconcile** — failed/partial ≠ WM advance; never `CONTINUOUS_INGESTION_READY`; unknown≠healthy; no distributed bus.  
5. **Holds composition** — CRI-00 EXTERNAL_HOLD; product Phase 3 / BENCH NOT_AUTHORIZED; FORBIDDEN auto-replace; hard-false façades; no rename; no SoftHSM-as-hardware.  
6. **Boundaries / TX-DEP-006** — unexpected empty; `cvr→migration` remains 0.  
7. **No self-approval** — reject any IW claim of final VERIFIED in drafts.

## Out of scope for Phase 7 implementation

New collectors · dual-inventory type merge · READY emission · distributed bus · prod cutover · Phase 3/BENCH reopen · merge to `main` without explicit user request.
