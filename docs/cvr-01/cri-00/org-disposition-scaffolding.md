# CRI-00 Organizational Disposition Scaffolding

| Field | Value |
|---|---|
| Assignment | `CRI-00-ORG-DISP` (scaffolding / honesty only) |
| Scaffolding status | **`CRI_00_ORG_DISPOSITION_SCAFFOLDING_COMPLETE`** |
| Organizational residual disposition | **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** (unchanged) |
| Engineering honesty | **`CRI_00_ENGINEERING_DISPOSITION_HONESTY_COMPLETE`** (pinned; not rewritten) |
| Tracking | **`CRI_00_AWAITING_EXTERNAL_ORGANIZATIONAL_DECISION`** |
| Verified handoff submission | **`SUBMISSION_UNVERIFIED`** |
| Handoff lifecycle (highest evidenced) | **`PACKAGE_AUTHORED`** |
| Owners verified | **0** — all `OWNER_UNKNOWN` |
| Risk acceptances (`ACCEPTED_RISK`) | **0** |
| Machine evidence | [`docs/evidence/cri/cri-00-org-disposition-scaffolding.json`](../../evidence/cri/cri-00-org-disposition-scaffolding.json) |
| Module | `cri/cri-00-org-disposition-scaffolding.ts` |
| Self-check | **NOT APPROVED** — awaiting independent review |

## Purpose

Advance CRI-00 disposition **scaffolding** as far as engineering may go under the explicit org-disp grant:

1. Machine-wire **verified handoff fields** (only evidenced states).
2. Document **exactly what organizational authority must fill**.
3. Keep residual disposition **incomplete** until attributable A1–A5 decisions exist.
4. Never invent owners or `ACCEPTED_RISK`.

This slice does **not** authorize Phase 3, CRI-01…05 product capability, BENCH workloads, continuous ingest/scale, or self-approval of disposition complete.

## Verified handoff (machine-locked)

| Field | Evidenced value | May engineering invent advance? |
|---|---|---|
| `packageAuthored` | `true` | — (already evidenced) |
| `submissionStatus` | `SUBMISSION_UNVERIFIED` | **No** |
| `lifecycleHighestEvidenced` | `PACKAGE_AUTHORED` | **No** |
| `submittedEvidenced` | `false` | **No** until transmission fill fields present |
| `deliveredEvidenced` | `false` | **No** |
| `humanAcknowledgedEvidenced` | `false` | **No** |
| `ownerAssignedEvidenced` | `false` | **No** |
| `decisionReceivedEvidenced` | `false` | **No** |
| `acknowledgmentsRecorded` | `0` | **No** |
| `ownerAssignmentsRecorded` | `0` | **No** |
| `decisionsReceivedCount` | `0` | **No** |
| `trackerAppointmentRouteOnly` | `true` | Tracker owner ≠ verified A3 |
| `silenceIsNotAcceptedRisk` | `true` | Binding honesty rule |

Criteria for advancing states: [`external-handoff-record.md`](./external-handoff-record.md). Intake surfaces: [`decision-intake-register.md`](./decision-intake-register.md).

## What organizational authority must fill

Engineering leaves these empty on purpose. Filling them is an **org authority** act, not an agent act.

### 1. Transmission (to leave `SUBMISSION_UNVERIFIED`)

| Field | Requirement |
|---|---|
| `authorizedChannelRecord` | Durable transmission through an authorized org channel |
| `intendedRecipientRole` | Named recipient role for the package |
| `packagePathsOrCommitsNamed` | Package paths / commits referenced in the transmission |
| `durableDeliveryReceipt` | Delivery confirmation attributable to that transmission |

### 2. Human acknowledgment (to reach `HUMAN_ACKNOWLEDGED`)

| Field | Requirement |
|---|---|
| `ackId` | Stable acknowledgment identifier |
| `timestamp` | ISO timestamp |
| `individual` | Named verified human |
| `roleVerified` | Whether the individual’s role was verified |
| `authorityBasis` | Mandate / delegation basis for acknowledgment |
| `packageReferenced` | Package paths/commits acknowledged |
| `evidence` | Durable evidence link |

Acknowledgment of receipt ≠ decision and ≠ `ACCEPTED_RISK`.

### 3. Owner assignment (to reach `OWNER_ASSIGNED`)

| Field | Requirement |
|---|---|
| `assignmentId` | Stable assignment identifier |
| `timestamp` | ISO timestamp |
| `findingsCovered` | Finding IDs covered |
| `individualOrCommittee` | Named human or attributable committee |
| `a1ToA5ScopesAccepted` | Which of A1–A5 scopes are accepted |
| `mandateEvidence` | Written mandate / delegation evidence |

One person must not be assumed to hold A1–A5 without explicit mandate. See [`decision-authority-matrix.md`](./decision-authority-matrix.md).

### 4. Per-finding decisions (to reach `DECISION_RECEIVED`)

For each of F-TB-IR-01…08, org authority must supply all of:

| Field | Requirement |
|---|---|
| `findingId` | `F-TB-IR-0N` |
| `respondingIndividual` | Named human or attributable committee signer |
| `verifiedOrganizationalRole` | Role held by responder |
| `authorityBasis` | Which of A1–A5 + mandate evidence |
| `exactDecision` | e.g. remediations / restrictions / `ACCEPTED_RISK` / pending evidence |
| `decisionScope` | Environments, workflows, claim language |
| `rationale` | Why; threat assumptions |
| `conditions` | Compensating controls / obligations |
| `effectiveDate` | ISO date |
| `reassessmentTriggers` | Events that reopen the decision |
| `evidenceReference` | Durable ticket / signed note / path |

Until filled: each finding remains `OPEN_AWAITING_ORG_AUTHORITY` / `OWNER_UNKNOWN` / `PENDING_AUTHORITY` / `acceptedRisk: false` / `filledByEngineering: false`.

## Placeholders (must stay empty until org fills)

| Finding | Status | Owner | Decision | `ACCEPTED_RISK` |
|---|---|---|---|---|
| F-TB-IR-01…08 | `OPEN_AWAITING_ORG_AUTHORITY` | `OWNER_UNKNOWN` | `PENDING_AUTHORITY` | **false** |

Record filled rows only in [`decision-intake-register.md`](./decision-intake-register.md) when attributable evidence exists — then update residual disposition. Scaffolding alone does **not** complete Outcome B.

## Explicit non-claims

See `nonClaims` in the evidence JSON: not disposition complete; not accepted risk; not owners invented/verified; not invented SUBMITTED/HUMAN_ACKNOWLEDGED; not Phase 3 / CRI capability auth; not a rewrite of `ff9682c` or the engineering-honesty digest; not self-approved.

## Related pack

| Document | Role |
|---|---|
| [`residual-risk-disposition.md`](./residual-risk-disposition.md) | Disposition register (still incomplete) |
| [`engineering-disposition-honesty.md`](./engineering-disposition-honesty.md) | Prior engineering honesty (pinned) |
| [`organizational-decision-readiness.md`](./organizational-decision-readiness.md) | Freeze / readiness |
| [`external-handoff-record.md`](./external-handoff-record.md) | Handoff lifecycle criteria |
| [`decision-intake-register.md`](./decision-intake-register.md) | Empty intake until org responds |
| [`executive-decision-sheet.md`](./executive-decision-sheet.md) | Concise decisions required |
| [`rpqm-77-escalation-package.md`](./rpqm-77-escalation-package.md) | Formal escalation body |
