# CRI-00 Residual Risk Disposition Register

| Field | Value |
|---|---|
| Assignment | `CRI-00-FORMAL-DISPOSITION-01` + `CRI-00-AUTHORITY-RESOLUTION-01` |
| Disposition status | **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** |
| Authority mapping status | **`CRI_00_AUTHORITY_MAPPING_COMPLETE`** |
| Independent review event | `ff9682c` — `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` |
| Disposition dossiers baseline | `68597c2` |
| Decision dossiers | [`decision-dossiers.md`](./decision-dossiers.md) |
| Decision authority matrix | [`decision-authority-matrix.md`](./decision-authority-matrix.md) |
| Approval readiness | [`approval-readiness.md`](./approval-readiness.md) |
| Roadmap | `docs/roadmap/cryptographic-resilience-intelligence-roadmap.md` |
| Actual decision owners verified | **None** — all UNKNOWN |
| Risk acceptances (`ACCEPTED_RISK`) | **0** |
| Implementation / CRI-01 authorization / Phase 3 | **None authorized** |

## Separation of records

| Layer | Meaning in this pack |
|---|---|
| Review findings | Independent review residuals F-TB-IR-01…08 at `ff9682c` |
| Engineering recommendations | REMEDIATE / RESTRICT / ACCEPT / DEFER_PENDING_EVIDENCE in dossiers |
| Owner decisions | **Not received** — all `PENDING_AUTHORITY`; actual owners **UNKNOWN** |
| Verified remediation | **None** |
| Accepted residual risks (CRI-00) | **None** — unapproved recommendations ≠ `ACCEPTED_RISK` |
| Interim restrictions | IR-INT-01…03 documented in [`approval-readiness.md`](./approval-readiness.md) (enforceable bounds, not acceptances) |
| Outstanding evidence | Named A1–A5 appointments; production config audits; WebAuthn e2e; expanded X-matrix probes; approval artifacts |

**Note:** IR pack phrases like “Accepted residual” describe review residual visibility under verified-with-limitations. They are **not** CRI-00 `ACCEPTED_RISK` decisions.

## Outcome tracking

| CRI-00 outcome | Required | Status |
|---|---|---|
| A — Assurance review recorded | Verdict at `ff9682c` | **Met** |
| B — Residual disposition completed | Per-finding owner decisions + evidence | **Not met** |

Completion requires all of:

- [x] All eight findings individually assessed (dossiers)
- [x] Authority **requirements** mapped (A1–A5) — [`decision-authority-matrix.md`](./decision-authority-matrix.md)
- [ ] Every decision assigned to an **identifiable authorized owner** (persons still **UNKNOWN**)
- [ ] Every required owner decision recorded
- [ ] Every closure supported by evidence and verification
- [ ] Every accepted risk explicitly approved
- [x] CRI-01 trust dependencies evaluated
- [x] Interim restrictions visible (IR-INT-01…03)

Therefore: **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** (authority mapping complete does **not** complete disposition).

## Interim restrictions (operator-visible)

| ID | Finding | Restriction |
|---|---|---|
| IR-INT-01 | F-TB-IR-04 | No integrity-trusted workflows on non-broker local artifacts |
| IR-INT-02 | F-TB-IR-01 | “Broker required” ⇒ SOCK ∧ `CVR_BROKER_REQUIRE=1` (or broker custody API) |
| IR-INT-03 | F-TB-IR-05 | No `CVR_IDENTITY_TEST_MODE` in production reviewer authn |

Full YAML + approval packets: [`approval-readiness.md`](./approval-readiness.md).

## Per-finding disposition table

| ID | Sev | Tech recommendation | Decision status | Required authority types | Actual owner | Approval evidence | CRI-01 dependency class |
|---|---|---|---|---|---|---|---|
| F-TB-IR-01 | Medium | RESTRICT | `PENDING_AUTHORITY` | A1–A5 (ops + evidence custody) | **UNKNOWN** | None | IR-INT-02; integrity-trusted ingest restriction |
| F-TB-IR-02 | Medium | RESTRICT / cond. ACCEPT | `PENDING_AUTHORITY` | A1–A5 (architecture + custody) | **UNKNOWN** | None | Token custody; no peer-cred claims |
| F-TB-IR-03 | Medium | ACCEPT visible TCB | `PENDING_AUTHORITY` | A1–A5 (architecture risk) | **UNKNOWN** | None | TCB visibility required |
| F-TB-IR-04 | Medium | RESTRICT | `PENDING_AUTHORITY` | A1–A5 (evidence integrity) | **UNKNOWN** | None | **IR-INT-01; blocks integrity-trusted CRI-01** w/o broker |
| F-TB-IR-05 | Medium | RESTRICT | `PENDING_AUTHORITY` | A1–A5 (IAM + production) | **UNKNOWN** | None | IR-INT-03; blocks prod authn-review if unrestricted |
| F-TB-IR-06 | Low | ACCEPT ops limitation | `PENDING_AUTHORITY` | A1–A5 (key custody) | **UNKNOWN** | None | Visible software-key residual |
| F-TB-IR-07 | Low | ACCEPT / RESTRICT platform | `PENDING_AUTHORITY` | A1–A5 (platform) | **UNKNOWN** | None | No Linux CRI-01 block |
| F-TB-IR-08 | Low | DEFER_PENDING_EVIDENCE | `PENDING_AUTHORITY` | A1–A5 (assurance coverage) | **UNKNOWN** | None | Gaps visible; completeness needs evidence |

## CRI-01 dependency summary (not an authorization)

| Class | Findings |
|---|---|
| Blocks integrity-trusted CRI-01 without restriction | F-TB-IR-04 (and misconfigured F-TB-IR-01) |
| Blocks production authenticated-review capability if unrestricted | F-TB-IR-05 |
| Bound by compensating controls / visibility | F-TB-IR-02, F-TB-IR-03, F-TB-IR-06, F-TB-IR-08 |
| Platform operational limitation | F-TB-IR-07 |

**This document does not authorize CRI-01.** Before any future CRI-01 authorization, complete owner decisions above and a dependency assessment against the CRI-01 gate in the roadmap.

## Remaining gates

1. Identify accountable human decision owners for each role.
2. Record approvals (or remediation orders) with dates and rationale.
3. Obtain outstanding evidence (ops config, WebAuthn e2e, probe expansion) where status requires it.
4. Only then consider `CRI_00_RESIDUAL_DISPOSITION_COMPLETE`.
5. Separately authorize CRI-01 only after the dependency gate is satisfied.

## Explicit prohibitions observed

- No implementation changes in this assignment’s intent beyond governance docs.
- No CRI-01…05 implementation or authorization.
- No Phase 3.
- No automatic risk acceptance.
- No retroactive change to `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS`.
