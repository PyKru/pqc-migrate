# External hold / FORBIDDEN honesty scaffolding

| Field | Value |
|---|---|
| Engineering slice | **`EXTERNAL-HOLD-SCAFFOLDING`** |
| Scaffolding status | **`EXTERNAL_HOLD_HONESTY_SCAFFOLDING_COMPLETE`** |
| Self-check | **NOT APPROVED** — awaiting Independent Reviewer |
| Backlog ref | Residual ranks **6–9, 11** (`residual-backlog-list.md`) |
| Machine evidence | [`docs/evidence/cri/external-hold-scaffolding.json`](../evidence/cri/external-hold-scaffolding.json) |
| Module | `cri/external-hold-scaffolding.ts` |
| Register | [`external-hold-register.md`](./external-hold-register.md) |

## Purpose

Tip-facing honesty pack that **locks** the residual items that engineering must **not** invent or close:

| Rank | ID | Class | Tip lock |
|---|---|---|---|
| 6 | CRI-00 owners / `ACCEPTED_RISK` | **`EXTERNAL_HOLD`** | Disposition incomplete; `OWNER_UNKNOWN`; `ACCEPTED_RISK=0` |
| 7 | BENCH-02 holdout seal / `NON_HOLDOUT_QUALIFIED` | **`EXTERNAL_HOLD`** | Holdout `NOT_SEALED`; verdict `BENCHMARK_REMEDIATION_REQUIRED` |
| 8 | N-CRCR7-A1 custody **complete** | **`EXTERNAL_HOLD`** | `ADVANCED_NOT_COMPLETE` — lab broker advance ≠ complete |
| 9 | Hybrid assurance **complete** / cryptographic agility **complete** | **`EXTERNAL_HOLD`** | CRI-04/05 epic slices **≠** complete |
| 11 | Auto production cert/key replace | **`FORBIDDEN`** | Operator-authorized only; never a Worker backlog item |

**Scaffolding complete ≠ holds resolved.** This pack does not invent owners, seal holdout, flip A1/hybrid/agility to complete, or enable auto production replace.

## Non-claims (binding)

- Not CRI-00 org disposition complete  
- Not invented owners / nonzero `ACCEPTED_RISK`  
- Not BENCH-02 holdout sealed / `NON_HOLDOUT_QUALIFIED` approved in writing  
- Not A1 cryptographic custody complete  
- Not hybrid assurance complete / cryptographic agility complete  
- Not auto production cert/key replace  
- Not self-approved  

## What this slice does

1. Machine-locks residual ranks 6–9, 11 with `EXTERNAL_HOLD` or `FORBIDDEN` classes.  
2. Documents required external authority for each hold.  
3. Pins tip docs + tests so Workers cannot quietly “complete” these claims.  

## What this slice does **not** do

- Resolve CRI-00 org disposition  
- Seal BENCH-02 holdout or approve `NON_HOLDOUT_QUALIFIED`  
- Mark A1 / hybrid / agility complete  
- Implement or authorize automatic production certificate/key replacement  
- Expand product under exhausted ENG-ORCH-01 grants  
- Self-approve independent review  

## Related tip SoTs (unchanged by this scaffolding)

- CRI-00: `docs/cvr-01/cri-00/org-disposition-scaffolding.md`  
- BENCH-02: `docs/bench-02-holdout-remediation/`  
- A1: `docs/cvr-01/cri-00/a1-custody-live-broker.md`  
- Hybrid / agility: `docs/cri/cri-04/`, `docs/cri/cri-05/`  
- Cert replace principle: `docs/migration/certificate-interop.md`
