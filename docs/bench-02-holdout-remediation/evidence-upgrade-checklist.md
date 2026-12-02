# Evidence Upgrade Checklist (E1–E9)

Machine source of truth: `evidence-upgrade-checklist.json`  
Derived from EXT-SCI-01 engagement readiness §2 and R3 remaining remediation.

**Upgrade eligible:** **No**  
**Verdict retained:** `BENCHMARK_REMEDIATION_REQUIRED`  
**Holdout retained:** `NOT_SEALED`

| ID | Criterion | Status |
|---|---|---|
| E1 | Named human reviewers + COI | `BLOCKED_EXTERNAL_HUMANS` |
| E2 | Independent initial labels | `BLOCKED_EXTERNAL_HUMANS` |
| E3 | Adjudication records | `BLOCKED_EXTERNAL_HUMANS` |
| E4 | Blindness attestation | `BLOCKED_EXTERNAL_HUMANS` |
| E5 | Frozen independent gold + SHA-256 | `UNMET` |
| E6A | Dual-control SEALED holdout + access logs | `UNMET` |
| E6B | NON_HOLDOUT_QUALIFIED approved in writing | `SCAFFOLD_ONLY` |
| E7 | Frozen protocol + baseline before scoring | `SCAFFOLD_ONLY` |
| E8 | Case-level metrics from independent run | `UNMET` |
| E9 | Independent methodology review accepting study | `UNMET` |

Scaffolding in this pack may satisfy documentation readiness for E6A/E6B/E7 **process text**, but statuses above refuse to mark human/custody outcomes as `MET`.
