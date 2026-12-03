---
cursor:
  subagentId: "bc-1b1363e1-ebb0-5499-9cd0-041a2634ae52"
---

# CRI-COLLECT-02 — Known limitations (kubernetes-tls)

| Id | Limitation | Disposition |
|---|---|---|
| K2-01 | **One vertical only** — kubernetes-tls filesystem; SSH already shipped under ENGINEERING-01 | By design |
| K2-02 | Observation kind **PARSED_FROM_CONFIGURATION** (weaker than certificates DIRECTLY_OBSERVED .pem paths) | Locked honesty |
| K2-03 | **Not** live Kubernetes API / cluster inventory (ADV-DISC-009) | Deferred |
| K2-04 | Minimal Secret YAML extract (no full YAML library) — lab single-line `tls.crt` supported; exotic folded forms may miss | Documented |
| K2-05 | Provenance ≠ CONFIRMED / ≠ certification | Locked (INV-CUST units) |
| K2-06 | CBOM first-bridged-evidence-row props (COLLECT-01 CL-06) | **Closed by CRI-COLLECT-05** — multi-observation indexed evidence slots |
| K2-07 | No durable Model B inventory store | Deferred |
| K2-08 | Collectors remain under `discovery/collectors/` | Deferred transform |
| K2-09 | CodeQL dashboard alerts from Stage 1 remain **PENDING_AUTH** | Separate track — not claimed cleared |

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · product Phase 3 / BENCH-03/04 expansion **NOT_AUTHORIZED** · no prod crypto · no rename · no SoftHSM-as-hardware claims · no dual-inventory merge.
