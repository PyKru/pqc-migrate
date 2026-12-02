# Request A/B Decision Readiness Matrix

| Field | Value |
|---|---|
| Assignment | `BENCH-REQUEST-AB-DECISION-PACK` |
| Decision-pack status | **`BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE`** |
| Aggregate decision state | **`REQUEST_B_APPROVED_REQUEST_A_AWAITING`** |
| Request A / BENCH-03 | **`NOT_AUTHORIZED`** |
| Request B / BENCH-04 | **`AUTHORIZED`** |
| Enforcement | **`STOP_UNAUTHORIZED_TRACKS_ONLY`** |

## Clarifying “decision ready”

| Meaning | State |
|---|---|
| Gate-resolution honesty locked | **Present** |
| Decision-facing dossiers for Request A and Request B | **Present** |
| Human APPROVED evidence for Request A | **Absent** |
| Human APPROVED evidence for Request B | **Present** (ENG-ORCH-01 `BENCH-04-WL`) |
| Workload / execution tree BENCH-03 | **Absent** |
| Workload / execution tree BENCH-04 | **Present** (`docs/bench-04/`) |
| Ready to authorize BENCH-03 without Request A APPROVED | **No** |

## Prerequisites vs authorization

| Prerequisite | Status | Authorizes workloads? |
|---|---|---|
| Proposal pack published | Present | **No** alone |
| Gate-resolution honesty complete | Present | **No** alone |
| Decision-pack honesty complete | Present | **No** alone |
| Request A human APPROVED + approver/date | Absent | Required for BENCH-03 only |
| Request B human APPROVED + approver/date | Present | Enables BENCH-04 only |
| Scientific holdout sealed / independent validation | Not established | Independent |
| Phase 3 kickoff readiness | Separate historical gate; lab product uses separate SoT (`docs/cvr-01/phase-3/`) | **No** for BENCH tracks |
| ADV-DISC-008 schema CI | Separate residual (closed on main) | **≠** BENCH-04 |

## Separate-track rule

| Pattern | Allowed? |
|---|---|
| Approve Request A only | Yes |
| Approve Request B only | Yes (current) |
| Infer A from B or B from A | **No** |
| Infer either from honesty packs | **No** |
