---
cursor:
  subagentId: "bc-2865aeed-833e-52e3-85fb-b6083405089e"
---

# CRI-COLLECT-03 — Known limitations (`tls-config`)

| Id | Limitation | Disposition |
|---|---|---|
| K3-01 | **One vertical only** — nginx/HAProxy filesystem TLS terminator config | By design |
| K3-02 | Observation kind **PARSED_FROM_CONFIGURATION** — not cert metadata, runtime, or negotiated | Locked honesty |
| K3-03 | Certificate/key **path refs are not opened** — no X.509 fingerprints from this collector | Locked |
| K3-04 | Apache/`httpd` SSL directives | **Closed by CRI-DISCOVERY-APACHE-TLS-01** — sibling collector `apache-tls` (not folded into this nginx/HAProxy vertical; see `../cri-discovery-apache-tls-01/`) |
| K3-05 | Minimal line-oriented extract — exotic includes/`map`/`if` blocks may miss | Documented |
| K3-06 | Provenance ≠ CONFIRMED / ≠ certification | Locked (INV-CUST units) |
| K3-07 | CBOM first-bridged-evidence-row props (COLLECT-01 CL-06) | **Closed by CRI-COLLECT-05** — multi-observation indexed evidence slots |
| K3-08 | No durable Model B inventory store | Deferred |
| K3-09 | Live K8s / cloud APIs still **not authorized** | Deferred (ADV-DISC-009+) |
| K3-10 | CodeQL dashboard alerts remain **PENDING_AUTH** | Separate track — not claimed cleared |
| K3-11 | Tip CI registry snapshot lag from #52 fixed in this PR — do not treat prior red `test` as unrelated product failure without this fix | Honesty |

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · product Phase 3 / BENCH-03/04 expansion **NOT_AUTHORIZED** · no prod crypto · no SoftHSM-as-hardware · no dual-inventory merge · never `CONTINUOUS_INGESTION_READY`.
