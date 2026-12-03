---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-COLLECT-02 — Known limitations

| Id | Limitation | Disposition |
|---|---|---|
| C2-01 | **One vertical only** — SSH provenance; certificates already done | By design |
| C2-02 | SSH observation kind remains **PARSED_FROM_CONFIGURATION** (weaker than cert DIRECTLY_OBSERVED) | Locked honesty |
| C2-03 | Provenance ≠ CONFIRMED / ≠ certification | Locked (INV-CUST negative+positive units post R1/R2) |
| C2-09 | Phase 3 IR @ `2c5ad95` **REMEDIATION_REQUIRED** (host-key digest ≠ file) | **Closed** by re-IR @ `81891ab` |
| C2-04 | CBOM still first-bridged-evidence-row props (COLLECT-01 CL-06) | **Closed by CRI-COLLECT-05** — multi-observation indexed evidence slots |
| C2-05 | No durable Model B inventory store | Deferred |
| C2-06 | Collectors remain under `discovery/collectors/` | Deferred transform |
| C2-07 | tls-endpoint / passive-network / cloud not opened | Deferred |
| C2-08 | Model A estate merge not opened | Phase 4 = reconcile-without-merge (no type merge) |

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · product Phase 3 / BENCH-03/04 expansion **NOT_AUTHORIZED** · no prod crypto · no rename to `cri` · no SoftHSM-as-hardware claims.
