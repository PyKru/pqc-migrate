# LIMITATIONS-DEPTH — live KMS / CAVP / org soak scope

| Field | Value |
|---|---|
| Assignment | `LIMITATIONS-DEPTH` (CRCR-44 residual backlog item 10) |
| Scope status | **`LIMITATIONS_DEPTH_SCOPE_COMPLETE`** |
| Measurement (all new residuals) | **`NOT_MEASURED`** |
| Evidence class | **`EXTERNAL`** |
| Self-check | **NOT APPROVED** — awaits Independent Reviewer |
| Parent partials retained | `L-PQC-01` · `L-HSM-02` · `L-RT-03` (still **partial**; not same-ID reopen) |
| Machine evidence | [`docs/evidence/limitations-depth-scope.json`](../evidence/limitations-depth-scope.json) |
| Module | `core/limitations/depth-scope.ts` |

## Purpose

Cut **new** residual / Worker assignment IDs for follow-on LIMITATIONS depth after landed `L-PQC-VECTORS` / `L-HSM-SOAK` / `L-RT-TLS-DICT` slices. This pack:

1. Names depth gaps that prior L-* work correctly left **partial**.
2. Labels each gap **`NOT_MEASURED`** / **`EXTERNAL`** until real evidence exists.
3. Refuses to fabricate live cloud-KMS soak JSON, NIST CAVP packs, or org soak results.
4. Keeps GATE promotions (`0.2.0-cloud`, runtime `1.0.0`) blocked.

## New residual IDs (not parent reopen)

| Residual | Worker ID | Parent | Depth |
|---|---|---|---|
| `L-DEPTH-01` | `L-DEPTH-KMS-LIVE` | `L-HSM-02` | Live cloud-KMS soak on disk → GATE `0.2.0-cloud` |
| `L-DEPTH-02` | `L-DEPTH-CAVP` | `L-PQC-01` | Operator/lab NIST CAVP / independent FIPS module packs |
| `L-DEPTH-03` | `L-DEPTH-ORG-SOAK` | `L-RT-03` | Org soak for runtime TLS assess → GATE `1.0.0` |

Detail: [`residual-ids.md`](./residual-ids.md) · retained limits: [`limitations.md`](./limitations.md).

## Honesty invariants

- SoftHSM ≠ physical HSM  
- `cloud-kms-mock` / endurance fixture ≠ live cloud KMS  
- Self-tests / deterministic KATs ≠ NIST CAVP / FIPS 140-3  
- Dictionary metrics ≠ org soak  
- Scope complete ≠ measured complete  
- Absent evidence ≠ fabricated PASS  

## Non-goals

- Inventing `docs/evidence/cloud-kms-soak-latest.json`  
- Inventing CAVP / FIPS module vector packs  
- Inventing org soak evidence  
- Promoting `gates/hsm-kms` to `0.2.0-cloud`  
- Promoting `gates/runtime-visibility` to `1.0.0`  
- Claiming whole-product FIPS / LIVE-SERVICE-VERIFIED  
- Reopening product trees under exhausted ENG-ORCH-01 grants  
- Self-approval  

## Commands

```bash
npm run limitations:depth-scope
npm run test:limitations-depth
```

## Follow-on Worker cuts (when EXTERNAL evidence exists)

1. `L-DEPTH-KMS-LIVE` — record honest soak; only then consider GATE `0.2.0-cloud`.  
2. `L-DEPTH-CAVP` — wire operator-supplied CAVP packs; keep noble KATs ≠ CAVP.  
3. `L-DEPTH-ORG-SOAK` — org-authorized soak under connection budget; then revisit runtime `1.0.0`.  
