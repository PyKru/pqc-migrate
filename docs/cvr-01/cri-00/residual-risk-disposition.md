# CRI-00 Residual Risk Disposition Register

| Field | Value |
|---|---|
| Assignment | CRI-00 formal disposition → authority → execution → enforcement → **org decision readiness** → **engineering honesty** |
| Disposition status | **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** |
| Engineering honesty status | **`CRI_00_ENGINEERING_DISPOSITION_HONESTY_COMPLETE`** — [`engineering-disposition-honesty.md`](./engineering-disposition-honesty.md) |
| Org disposition scaffolding | **`CRI_00_ORG_DISPOSITION_SCAFFOLDING_COMPLETE`** — [`org-disposition-scaffolding.md`](./org-disposition-scaffolding.md) (does **not** complete disposition) |
| Authority mapping status | **`CRI_00_AUTHORITY_MAPPING_COMPLETE`** |
| Org decision readiness | **`CRI_00_ORGANIZATIONAL_DECISION_READINESS_COMPLETE`** (does **not** complete disposition) |
| Decision execution | Paths documented; owners still `OWNER_UNKNOWN`; no decisions received |
| Enforcement escalation | IR-INT classifications + ARP probes; freeze tip `4be4893` |
| Enforcement assessment | [`interim-restriction-enforcement-assessment.md`](./interim-restriction-enforcement-assessment.md) |
| Escalation package | [`rpqm-77-escalation-package.md`](./rpqm-77-escalation-package.md) — `PACKAGE_AUTHORED` / `SUBMISSION_UNVERIFIED` |
| Org readiness pack | [`organizational-decision-readiness.md`](./organizational-decision-readiness.md) · [`canonical-evidence-index.md`](./canonical-evidence-index.md) · [`executive-decision-sheet.md`](./executive-decision-sheet.md) |
| External handoff | [`external-handoff-record.md`](./external-handoff-record.md) — still `SUBMISSION_UNVERIFIED`; no human ack; verified fields machine-wired |
| Decision intake | [`decision-intake-register.md`](./decision-intake-register.md) — **0** decisions received; org-authority fill schema locked |
| Tracking (not disposition) | **`CRI_00_AWAITING_EXTERNAL_ORGANIZATIONAL_DECISION`** — [`external-decision-monitoring.md`](./external-decision-monitoring.md) |
| Independent review event | `ff9682c` — `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` (**preserved**) |
| Disposition dossiers baseline | `68597c2` |
| Authority mapping commits | `a204ef5`, `7c6b589` |
| Machine evidence | [`docs/evidence/cri/cri-00-residual-disposition.json`](../../evidence/cri/cri-00-residual-disposition.json) · [`docs/evidence/cri/cri-00-org-disposition-scaffolding.json`](../../evidence/cri/cri-00-org-disposition-scaffolding.json) |
| Decision dossiers | [`decision-dossiers.md`](./decision-dossiers.md) |
| Decision authority matrix | [`decision-authority-matrix.md`](./decision-authority-matrix.md) |
| Approval readiness | [`approval-readiness.md`](./approval-readiness.md) |
| Decision execution register | [`decision-execution-register.md`](./decision-execution-register.md) |
| Interim restriction assurance | [`interim-restriction-assurance.md`](./interim-restriction-assurance.md) |
| Roadmap | `docs/roadmap/cryptographic-resilience-intelligence-roadmap.md` |
| Actual decision owners verified | **None** — all `OWNER_UNKNOWN` |
| Risk acceptances (`ACCEPTED_RISK`) | **0** |
| Implementation / CRI-01 authorization / Phase 3 | **None authorized** (honesty remediations for IR-INT-01…03 only) |
| Self-check | **NOT APPROVED** |

## Separation of records

| Layer | Meaning in this pack |
|---|---|
| Review findings | Independent review residuals F-TB-IR-01…08 at `ff9682c` |
| Engineering recommendations | REMEDIATE / RESTRICT / ACCEPT / DEFER_PENDING_EVIDENCE in dossiers |
| Engineering honesty remediations | Runtime fail-closed / promotion gates for IR-INT-01…03 — **not** owner decisions |
| Owner decisions | **Not received** — all `PENDING_AUTHORITY`; owners **`OWNER_UNKNOWN`** |
| Escalation route | RPQM-77 (For Review) → tracker owner appointment of A1–A5; then RPQM-65 — **not** verified A3 |
| Verified remediation (A4 closure) | **None** — honesty slice awaits independent review |
| Accepted residual risks (CRI-00) | **None** — unapproved recommendations ≠ `ACCEPTED_RISK` |
| Interim restrictions | IR-INT-01…03 documented; now **partially technically enforced** in lab — still **not production-verified** |
| Outstanding evidence | Named A1–A5 appointments; durable approval artifacts; production config audits; WebAuthn e2e; A4 of honesty slice |

**Note:** IR pack phrases like “Accepted residual” describe review residual visibility under verified-with-limitations. They are **not** CRI-00 `ACCEPTED_RISK` decisions.

## Outcome tracking

| CRI-00 outcome | Required | Status |
|---|---|---|
| A — Assurance review recorded | Verdict at `ff9682c` | **Met** |
| B — Residual disposition completed | Per-finding owner decisions + evidence | **Not met** |
| C — Engineering disposition honesty | Fail-closed interim restrictions + machine lock | **Met** (`CRI_00_ENGINEERING_DISPOSITION_HONESTY_COMPLETE`) |

Organizational completion still requires all of:

- [x] All eight findings individually assessed (dossiers)
- [x] Authority **requirements** mapped (A1–A5) — [`decision-authority-matrix.md`](./decision-authority-matrix.md)
- [x] Decision-execution paths + escalation documented — [`decision-execution-register.md`](./decision-execution-register.md)
- [x] Engineering honesty remediations for IR-INT-01…03 (lab) — [`engineering-disposition-honesty.md`](./engineering-disposition-honesty.md)
- [x] Org disposition scaffolding + verified handoff fields + org-authority fill schema — [`org-disposition-scaffolding.md`](./org-disposition-scaffolding.md)
- [ ] Every decision assigned to an **identifiable authorized owner** (still `OWNER_UNKNOWN`)
- [ ] Every required owner decision recorded
- [ ] Every closure supported by evidence and verification
- [ ] Every accepted risk explicitly approved
- [x] CRI-01 trust dependencies evaluated
- [x] Interim restrictions visible + enforcement **assessed** (IR-INT-01…03)

Therefore: **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** (scaffolding / engineering honesty ≠ disposition complete).

## Interim restrictions (operator-visible)

| ID | Finding | Restriction | Enforcement class (post–honesty) |
|---|---|---|---|
| IR-INT-01 | F-TB-IR-04 | No integrity-trusted workflows on non-broker local artifacts | **`PARTIALLY_TECHNICALLY_ENFORCED`** — `INTEGRITY_VERIFIED` elevation gated; local sync path still exists; not prod-verified |
| IR-INT-02 | F-TB-IR-01 | “Broker required” ⇒ `CVR_BROKER_REQUIRE=1` fails closed on sync ingest (or broker custody API) | **`PARTIALLY_TECHNICALLY_ENFORCED`** / not prod-verified |
| IR-INT-03 | F-TB-IR-05 | No `CVR_IDENTITY_TEST_MODE` helpers in `NODE_ENV=production` | **`PARTIALLY_TECHNICALLY_ENFORCED`** / not prod-verified |

YAML source: [`approval-readiness.md`](./approval-readiness.md). Assessment: [`interim-restriction-assurance.md`](./interim-restriction-assurance.md). Honesty pack: [`engineering-disposition-honesty.md`](./engineering-disposition-honesty.md).

## Per-finding disposition table

| ID | Sev | Tech recommendation | Decision status | Owner ID state | Approval evidence | CRI-01 dependency class |
|---|---|---|---|---|---|---|
| F-TB-IR-01 | Medium | RESTRICT / **engineering REMEDIATE** (REQUIRE fail-closed) | `PENDING_AUTHORITY` | `OWNER_UNKNOWN` | None | IR-INT-02; integrity-trusted ingest restriction |
| F-TB-IR-02 | Medium | RESTRICT / cond. ACCEPT | `PENDING_AUTHORITY` | `OWNER_UNKNOWN` | None | Token custody; no peer-cred claims |
| F-TB-IR-03 | Medium | ACCEPT visible TCB | `PENDING_AUTHORITY` | `OWNER_UNKNOWN` | None | TCB visibility required |
| F-TB-IR-04 | Medium | RESTRICT / **engineering GATE** on INTEGRITY_VERIFIED | `PENDING_AUTHORITY` | `OWNER_UNKNOWN` | None | **IR-INT-01; blocks integrity-trusted CRI-01** w/o broker |
| F-TB-IR-05 | Medium | RESTRICT / **engineering REMEDIATE** (prod helper refuse) | `PENDING_AUTHORITY` | `OWNER_UNKNOWN` | None | IR-INT-03; blocks prod authn-review if unrestricted |
| F-TB-IR-06 | Low | ACCEPT ops limitation | `PENDING_AUTHORITY` | `OWNER_UNKNOWN` | None | Visible software-key residual |
| F-TB-IR-07 | Low | ACCEPT / RESTRICT platform | `PENDING_AUTHORITY` | `OWNER_UNKNOWN` | None | No Linux CRI-01 block |
| F-TB-IR-08 | Low | DEFER_PENDING_EVIDENCE | `PENDING_AUTHORITY` | `OWNER_UNKNOWN` | None | Gaps visible; completeness needs evidence |

## CRI-01 dependency summary (not an authorization)

| Class | Findings |
|---|---|
| Blocks integrity-trusted CRI-01 without restriction | F-TB-IR-04 (and misconfigured F-TB-IR-01) |
| Blocks production authenticated-review capability if unrestricted | F-TB-IR-05 |
| Bound by compensating controls / visibility | F-TB-IR-02, F-TB-IR-03, F-TB-IR-06, F-TB-IR-08 |
| Platform operational limitation | F-TB-IR-07 |

**This document does not authorize CRI-01.** Before any future CRI-01 authorization, complete owner decisions above and a dependency assessment against the CRI-01 gate in the roadmap.

## Remaining gates

1. Via RPQM-77 escalation: appoint accountable humans/committees for A1–A5 (mandate evidence).
2. Record approvals meeting minimum evidence in [`decision-execution-register.md`](./decision-execution-register.md).
3. Obtain outstanding evidence (ops config for IR-INT-02/03, WebAuthn e2e, A4 of honesty slice) where status requires it.
4. Only then consider `CRI_00_RESIDUAL_DISPOSITION_COMPLETE`.
5. Separately authorize CRI-01 only after the dependency gate is satisfied.

## Explicit prohibitions observed

- No CRI-01…05 product capability implementation or authorization.
- No Phase 3.
- No automatic risk acceptance / fabricated owners.
- No retroactive change to `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` at `ff9682c`.
- Engineering honesty remediations only as required for interim-restriction honesty under this grant.
