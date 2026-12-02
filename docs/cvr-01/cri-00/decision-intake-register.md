# CRI-00 Decision Intake Register

| Field | Value |
|---|---|
| Assignment | `CRI-00-EXTERNAL-HANDOFF-01` (+ `CRI-00-ORG-DISP` scaffolding) |
| Companion handoff | [`external-handoff-record.md`](./external-handoff-record.md) |
| Org must-fill schema | [`org-disposition-scaffolding.md`](./org-disposition-scaffolding.md) · machine `orgAuthorityMustFill` |
| Freeze | `d6a9e96` |
| Disposition | **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** |
| Decisions received | **0** |
| Acknowledgments of receipt (human) | **0** |
| Engineering may fill decision rows? | **No** — `filledByEngineering: false` until org authority acts |

## Purpose

Controlled intake for organizational responses to the frozen CRI-00 package. Engineering records attributable responses here; engineering **must not** invent decisions.

**Acknowledgment of receipt ≠ decision.** A human may acknowledge the package (`HUMAN_ACKNOWLEDGED`) without deciding any finding. Only rows that meet § Decision record schema count as `DECISION_RECEIVED` for that finding.

## Decision record schema (required fields)

| Field | Requirement |
|---|---|
| Finding ID | `F-TB-IR-0N` |
| Responding individual | Named human (or named committee with attributable signer) |
| Verified organizational role | Role held by responder |
| Authority basis | Which of A1–A5; mandate/delegation evidence reference |
| Exact decision | e.g. `REMEDIATION_REQUIRED` · `CONDITIONALLY_ALLOWED` · `ACCEPTED_RISK` · `PENDING_EVIDENCE` · restriction approval / rejection |
| Decision scope | Environments, workflows, claim language covered |
| Rationale | Why; threat assumptions |
| Conditions | Compensating controls / obligations |
| Effective date | ISO date |
| Reassessment triggers | Events that reopen the decision |
| Evidence reference | Durable link (ticket, signed note, path) |

Incomplete rows must remain **open** — not silently treated as acceptance.

## Receipt acknowledgment log (not decisions)

| Ack ID | Timestamp | Individual | Role verified? | Authority basis | Package referenced | Evidence | Advances to |
|---|---|---|---|---|---|---|---|
| — | — | **None recorded** | — | — | — | — | — |

When a verified human acknowledges receipt, add a row and update [`external-handoff-record.md`](./external-handoff-record.md) to `HUMAN_ACKNOWLEDGED` **only** with that evidence.

## Owner assignment log

| Assignment ID | Timestamp | Findings covered | Individual / committee | A1–A5 scopes accepted | Mandate evidence | Advances to |
|---|---|---|---|---|---|---|
| — | — | — | **None recorded** | — | — | — |

## Per-finding decision intake

### F-TB-IR-01

| Field | Value |
|---|---|
| Status | **OPEN** — awaiting `DECISION_RECEIVED` |
| Responding individual | — |
| Verified organizational role | — |
| Authority basis | — |
| Exact decision | — |
| Decision scope | — |
| Rationale | — |
| Conditions | — |
| Effective date | — |
| Reassessment triggers | — |
| Evidence reference | — |

### F-TB-IR-02

| Field | Value |
|---|---|
| Status | **OPEN** |
| Responding individual | — |
| Verified organizational role | — |
| Authority basis | — |
| Exact decision | — |
| Decision scope | — |
| Rationale | — |
| Conditions | — |
| Effective date | — |
| Reassessment triggers | — |
| Evidence reference | — |

### F-TB-IR-03

| Field | Value |
|---|---|
| Status | **OPEN** |
| Responding individual | — |
| Verified organizational role | — |
| Authority basis | — |
| Exact decision | — |
| Decision scope | — |
| Rationale | — |
| Conditions | — |
| Effective date | — |
| Reassessment triggers | — |
| Evidence reference | — |

### F-TB-IR-04

| Field | Value |
|---|---|
| Status | **OPEN** |
| Responding individual | — |
| Verified organizational role | — |
| Authority basis | — |
| Exact decision | — |
| Decision scope | — |
| Rationale | — |
| Conditions | — |
| Effective date | — |
| Reassessment triggers | — |
| Evidence reference | — |

### F-TB-IR-05

| Field | Value |
|---|---|
| Status | **OPEN** |
| Responding individual | — |
| Verified organizational role | — |
| Authority basis | — |
| Exact decision | — |
| Decision scope | — |
| Rationale | — |
| Conditions | — |
| Effective date | — |
| Reassessment triggers | — |
| Evidence reference | — |

### F-TB-IR-06

| Field | Value |
|---|---|
| Status | **OPEN** |
| Responding individual | — |
| Verified organizational role | — |
| Authority basis | — |
| Exact decision | — |
| Decision scope | — |
| Rationale | — |
| Conditions | — |
| Effective date | — |
| Reassessment triggers | — |
| Evidence reference | — |

### F-TB-IR-07

| Field | Value |
|---|---|
| Status | **OPEN** |
| Responding individual | — |
| Verified organizational role | — |
| Authority basis | — |
| Exact decision | — |
| Decision scope | — |
| Rationale | — |
| Conditions | — |
| Effective date | — |
| Reassessment triggers | — |
| Evidence reference | — |

### F-TB-IR-08

| Field | Value |
|---|---|
| Status | **OPEN** |
| Responding individual | — |
| Verified organizational role | — |
| Authority basis | — |
| Exact decision | — |
| Decision scope | — |
| Rationale | — |
| Conditions | — |
| Effective date | — |
| Reassessment triggers | — |
| Evidence reference | — |

## Intake rollup

| Finding | Intake status | Decision received? |
|---|---|---|
| F-TB-IR-01 | OPEN | No |
| F-TB-IR-02 | OPEN | No |
| F-TB-IR-03 | OPEN | No |
| F-TB-IR-04 | OPEN | No |
| F-TB-IR-05 | OPEN | No |
| F-TB-IR-06 | OPEN | No |
| F-TB-IR-07 | OPEN | No |
| F-TB-IR-08 | OPEN | No |

## Non-response handling (active)

| Item | Action |
|---|---|
| Handoff state | Preserve **`SUBMISSION_UNVERIFIED`** (or last evidenced state) |
| Lack of response | Recorded in [`external-handoff-record.md`](./external-handoff-record.md) transmission log |
| Escalation | Only documented path: RPQM-77 → RPQM-65; **no** invented deadline/authority |
| Interim restrictions | Remain visible (IR-INT-01…03 truth table unchanged) |
| Findings | Remain unresolved / `PENDING_AUTHORITY` |
| Risk acceptance | **Not** inferred from silence |

## Disposition gate

Update [`residual-risk-disposition.md`](./residual-risk-disposition.md) decision outcomes **only** when this register contains attributable `DECISION_RECEIVED` evidence for the finding. This assignment alone does **not** complete CRI-00 disposition.
