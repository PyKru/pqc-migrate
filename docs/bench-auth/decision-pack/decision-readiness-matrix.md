# Request A/B Decision Readiness Matrix

| Field | Value |
|---|---|
| Assignment | `BENCH-REQUEST-AB-DECISION-PACK` |
| Decision-pack status | **`BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE`** |
| Aggregate decision state | **`REQUEST_A_AND_B_APPROVED`** |
| Request A / BENCH-03 | **`AUTHORIZED`** |
| Request B / BENCH-04 | **`AUTHORIZED`** |
| Enforcement | **`STOP_UNAUTHORIZED_TRACKS_ONLY`** |
| Holdout | **`NOT_SEALED`** |
| Self-check | **NOT APPROVED** (IR required) |

## Clarifying “decision ready”

| Meaning | State |
|---|---|
| Gate-resolution honesty locked | **Present** |
| Decision-facing dossiers for Request A and Request B | **Present** |
| Human APPROVED evidence for Request A | **Present** (ENG-ORCH-01 `BENCH-03-WL`) |
| Human APPROVED evidence for Request B | **Present** (ENG-ORCH-01 `BENCH-04-WL`) |
| Workload / execution tree BENCH-03 | **Present** (`docs/bench-03/`) |
| Workload / execution tree BENCH-04 | **Present** (`docs/bench-04/`) |
| Are BENCH-03 results self-approved? | **No** |
| Are BENCH-04 results self-approved? | **No** |

## Prerequisites vs authorization

| Prerequisite | Status | Authorizes workloads? |
|---|---|---|
| Proposal pack published | Present | **No** alone |
| Gate-resolution honesty complete | Present | **No** alone |
| Decision-pack honesty complete | Present | **No** alone |
| Request A human APPROVED + approver/date | Present | Enables BENCH-03 only |
| Request B human APPROVED + approver/date | Present | Enables BENCH-04 only |
| Scientific holdout sealed / independent validation | Not established | Independent |
| Phase 3 kickoff readiness | Separate historical gate; lab product uses separate SoT (`docs/cvr-01/phase-3/`) | **No** for BENCH tracks |
| ADV-DISC-008 schema CI | Separate residual (closed on main) | **≠** BENCH-04 |

## Separate-track rule

| Pattern | Allowed? |
|---|---|
| Approve Request A without Request B | **Yes** (historical path) |
| Approve Request B without Request A | **Yes** (historical path) |
| Approve both (current tip) | **Yes** — additive coexistence |
| Treat A approval as B approval | **No** |
| Treat B approval as A approval | **No** |
| May `docs/bench-03/` | **Yes** (after Request A APPROVED) |
| May `docs/bench-04/` | **Yes** (after Request B APPROVED) |
| Emit sealed-holdout / enterprise-ready claims | **No** |
