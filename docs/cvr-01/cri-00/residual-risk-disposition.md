# CRI-00 Residual Risk Disposition Register

| Field | Value |
|---|---|
| Assignment | `CRI-00-FORMAL-DISPOSITION-01` |
| Status | **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** |
| Independent review event | `ff9682c` — `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` |
| Roadmap tip verified | `96394a4` |
| Decision dossiers | [`decision-dossiers.md`](./decision-dossiers.md) |
| Roadmap | `docs/roadmap/cryptographic-resilience-intelligence-roadmap.md` |
| Implementation / CRI-01 authorization / Phase 3 | **None authorized** |

## Separation of records

| Layer | Meaning in this pack |
|---|---|
| Review findings | Independent review residuals F-TB-IR-01…08 at `ff9682c` |
| Engineering recommendations | REMEDIATE / RESTRICT / ACCEPT / DEFER_PENDING_EVIDENCE in dossiers |
| Owner decisions | **Not received** — all `PENDING_AUTHORITY` |
| Verified remediation | **None** in this assignment (no implementation) |
| Accepted residual risks (CRI-00) | **None** — unapproved recommendations ≠ `ACCEPTED_RISK` |
| Outstanding evidence | Production config audits, WebAuthn e2e, expanded X-matrix probes, named owner approvals |

**Note:** IR pack phrases like “Accepted residual” describe review residual visibility under verified-with-limitations. They are **not** CRI-00 `ACCEPTED_RISK` decisions.

## Outcome tracking

| CRI-00 outcome | Required | Status |
|---|---|---|
| A — Assurance review recorded | Verdict at `ff9682c` | **Met** |
| B — Residual disposition completed | Per-finding owner decisions + evidence | **Not met** |

Completion requires all of:

- [x] All eight findings individually assessed (dossiers)
- [ ] Every decision assigned to an **identifiable authorized owner** (roles named; **persons/approvals missing**)
- [ ] Every required owner decision recorded
- [ ] Every closure supported by evidence and verification
- [ ] Every accepted risk explicitly approved
- [x] CRI-01 trust dependencies evaluated (in dossiers + below)
- [x] Remaining restrictions/remediation made visible

Therefore: **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`**.

## Per-finding disposition table

| ID | Sev | Review finding (preserved) | Tech recommendation | Decision status | Owner role | Approval | CRI-01 dependency class |
|---|---|---|---|---|---|---|---|
| F-TB-IR-01 | Medium | REQUIRE alone ≠ broker gate; needs SOCK∧REQUIRE | RESTRICT | `PENDING_AUTHORITY` | Security Assurance Lead + CVR product owner | No | Operational restriction for integrity-trusted ingest |
| F-TB-IR-02 | Medium | No SO_PEERCRED; HMAC token IPC | RESTRICT / conditional ACCEPT | `PENDING_AUTHORITY` | Security Assurance Lead | No | Compensating controls (token custody); no peer-cred claims |
| F-TB-IR-03 | Medium | Broker UID/process can mutate evidence (TCB) | ACCEPT (visible TCB) | `PENDING_AUTHORITY` | Architect + Security Assurance Lead | No | No blanket block if TCB visible; blocks immunity claims |
| F-TB-IR-04 | Medium | Default sync ingest app-mutable local artifacts | RESTRICT | `PENDING_AUTHORITY` | Security Assurance Lead + CRI program owner | No | **Blocks integrity-trusted CRI-01** without broker custody |
| F-TB-IR-05 | Medium | WebAuthn CI/test-mode injection path | RESTRICT | `PENDING_AUTHORITY` | Security Assurance Lead | No | Blocks prod authenticated-review capability if test mode usable |
| F-TB-IR-06 | Low | Software Ed25519 keys; no HSM | ACCEPT (ops limitation) | `PENDING_AUTHORITY` | Security Assurance Lead | No | No material block if software-key residual visible |
| F-TB-IR-07 | Low | Windows isolation not implemented | ACCEPT / RESTRICT platform | `PENDING_AUTHORITY` | CVR product owner | No | No material Linux CRI-01 block |
| F-TB-IR-08 | Low | Partial X3/X8/X11/X12 coverage | DEFER_PENDING_EVIDENCE | `PENDING_AUTHORITY` | Adversarial Strategist + Security Assurance Lead | No | No blanket block if gaps visible; `PENDING_EVIDENCE` for completeness claims |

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
