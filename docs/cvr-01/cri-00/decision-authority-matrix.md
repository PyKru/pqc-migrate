# CRI-00 Decision Authority Matrix

| Field | Value |
|---|---|
| Assignment | `CRI-00-AUTHORITY-RESOLUTION-01` |
| Status | **`CRI_00_AUTHORITY_MAPPING_COMPLETE`** |
| Does this complete residual disposition? | **No** — disposition remains `CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE` |
| Baseline commit | `68597c2` |
| HEAD at mapping time | `a204ef5` (includes baseline `68597c2`) |
| Independent review | `ff9682c` — `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` |
| Dossiers | [`decision-dossiers.md`](./decision-dossiers.md) |
| Approval readiness | [`approval-readiness.md`](./approval-readiness.md) |
| Decision execution register | [`decision-execution-register.md`](./decision-execution-register.md) |
| Interim restriction assurance | [`interim-restriction-assurance.md`](./interim-restriction-assurance.md) |
| Disposition register | [`residual-risk-disposition.md`](./residual-risk-disposition.md) |

## Organizational verification (what is known vs unknown)

| Fact | Verified? | Evidence |
|---|---|---|
| Project tracker member “Krutik Shah” exists and owns task RPQM-65 | Yes (tracker) | Cursor Project tracker member list / RPQM-65 owner |
| Named humans hold formal “Security Assurance Lead”, “CVR product owner”, “IAM owner”, etc. | **No** | Roles appear in CRI docs as **required role types**, not verified org appointments |
| Written RACI / risk-acceptance charter for CRI/CVR | **Unavailable** | Not found under `docs/` |
| Separate independent assurance reviewer (non–same-lineage) assigned | **No** | `ff9682c` discloses same-lineage COI |
| Production service owner for broker/IdP | **Unknown** | Not recorded in-repo |

**Rule:** Potential roles below are **authority requirements**, not assertions that the organization currently staffs them. Actual decision owners remain **UNKNOWN** until an authorized human is named with evidence of mandate.

## Authority type legend

| Code | Authority | Typical SoD note |
|---|---|---|
| A1 | Authorize **remediation** (change code/config/process) | May be engineering + security |
| A2 | Approve **operational restrictions** (enforceable bounds) | Ops / product / security |
| A3 | Formally **accept residual risk** (`ACCEPTED_RISK`) | Risk owner — **not** the sole implementer by default |
| A4 | **Independently verify** closure | Prefer reviewer **not** same lineage as implementer for stronger assurance |
| A5 | Authorize **dependent CRI capabilities** (e.g., CRI-01) | Program/product + security gate |

One person must **not** be assumed to hold A1–A5 simultaneously without explicit mandate.

### Segregation of duties and COI

| Conflict | Requirement |
|---|---|
| Implementer / same-lineage reviewer accepting residual risk alone | **Discouraged**; A3 should be distinct from implementer where org allows; at minimum A3 decision must be explicit, dated, and attributable |
| A4 “independent verification” by same lineage as TBEAR implementer | Allowed for local reproducibility with COI disclosure; **not** third-party assurance (`ff9682c`) |
| A5 CRI-01 authorization by engineering agent | **Prohibited** in this assignment |
| Engineering agent inventing owners or recording fake approvals | **Prohibited** |

---

## Required authority by finding

### F-TB-IR-01 — REQUIRE alone ≠ broker gate

| Authority | Required role type | Actual owner | Verified? |
|---|---|---|---|
| A1 Remediation | Evidence custody/system owner + engineering | **UNKNOWN** | No |
| A2 Operational restriction | Production service owner + product security owner | **UNKNOWN** | No |
| A3 Accept residual | Product security owner (risk acceptance) | **UNKNOWN** | No |
| A4 Verify closure | Independent assurance reviewer (prefer unconflicted) | **UNKNOWN** | No |
| A5 Dependent CRI | CRI program owner + product security owner | **UNKNOWN** | No |
| Primary risk domain | Evidence custody / integrity; operational deployment restrictions | | |

### F-TB-IR-02 — HMAC token IPC / no SO_PEERCRED

| Authority | Required role type | Actual owner | Verified? |
|---|---|---|---|
| A1 Remediation | Evidence custody/system owner + security architecture owner | **UNKNOWN** | No |
| A2 Restriction | Production service owner (token custody) | **UNKNOWN** | No |
| A3 Accept residual | Product security owner + security architecture owner | **UNKNOWN** | No |
| A4 Verify closure | Independent assurance reviewer | **UNKNOWN** | No |
| A5 Dependent CRI | CRI program owner (claims about IPC auth) | **UNKNOWN** | No |
| Primary risk domain | Security architecture; evidence custody | | |

### F-TB-IR-03 — Broker UID/process is TCB

| Authority | Required role type | Actual owner | Verified? |
|---|---|---|---|
| A1 Remediation | Security architecture owner (host/TCB hardening programs) | **UNKNOWN** | No |
| A2 Restriction | Production service owner (broker host controls) | **UNKNOWN** | No |
| A3 Accept residual | Product security owner + security architecture owner | **UNKNOWN** | No |
| A4 Verify closure | Independent assurance reviewer | **UNKNOWN** | No |
| A5 Dependent CRI | CRI program owner (must retain TCB visibility in claims) | **UNKNOWN** | No |
| Primary risk domain | Security architecture; evidence authenticity/integrity under TCB compromise | | |

### F-TB-IR-04 — Non-broker local mutable artifacts

| Authority | Required role type | Actual owner | Verified? |
|---|---|---|---|
| A1 Remediation | Evidence custody/system owner + engineering | **UNKNOWN** | No |
| A2 Restriction | Production service owner + product security owner | **UNKNOWN** | No |
| A3 Accept residual | Product security owner (**high bar** — accepting same-UID mutable evidence) | **UNKNOWN** | No |
| A4 Verify closure | Independent assurance reviewer | **UNKNOWN** | No |
| A5 Dependent CRI | CRI program owner (**integrity-trusted CRI-01 blocked** without broker scope) | **UNKNOWN** | No |
| Primary risk domain | Evidence custody and integrity; production security acceptance | | |

### F-TB-IR-05 — WebAuthn test-mode path

| Authority | Required role type | Actual owner | Verified? |
|---|---|---|---|
| A1 Remediation | Identity and access management owner + engineering | **UNKNOWN** | No |
| A2 Restriction | Production service owner + IAM owner | **UNKNOWN** | No |
| A3 Accept residual | Product security owner + IAM owner | **UNKNOWN** | No |
| A4 Verify closure | Independent assurance reviewer | **UNKNOWN** | No |
| A5 Dependent CRI | CRI program owner (authenticated-review capabilities) | **UNKNOWN** | No |
| Primary risk domain | Identity and authentication; production security acceptance | | |

### F-TB-IR-06 — Software Ed25519 keys / no HSM

| Authority | Required role type | Actual owner | Verified? |
|---|---|---|---|
| A1 Remediation | Security architecture owner (HSM program if any) | **UNKNOWN** | No |
| A2 Restriction | Production service owner (key file custody) | **UNKNOWN** | No |
| A3 Accept residual | Product security owner | **UNKNOWN** | No |
| A4 Verify closure | Independent assurance reviewer | **UNKNOWN** | No |
| A5 Dependent CRI | CRI program owner (attestation custody claims) | **UNKNOWN** | No |
| Primary risk domain | Security architecture; attestation key custody | | |

### F-TB-IR-07 — Windows isolation unsupported

| Authority | Required role type | Actual owner | Verified? |
|---|---|---|---|
| A1 Remediation | Evidence custody/system owner (if Windows support ever authorized) | **UNKNOWN** | No |
| A2 Restriction | Production service owner + product owner (platform matrix) | **UNKNOWN** | No |
| A3 Accept residual | Product security owner / product owner | **UNKNOWN** | No |
| A4 Verify closure | Independent assurance reviewer | **UNKNOWN** | No |
| A5 Dependent CRI | CRI program owner (Windows-hosted integrity claims) | **UNKNOWN** | No |
| Primary risk domain | Operational deployment restrictions; platform support | | |

### F-TB-IR-08 — Partial X3/X8/X11/X12 coverage

| Authority | Required role type | Actual owner | Verified? |
|---|---|---|---|
| A1 Remediation | Adversarial assurance owner + engineering (probe expansion) | **UNKNOWN** | No |
| A2 Restriction | Product security owner (limit completeness claims) | **UNKNOWN** | No |
| A3 Accept residual | Product security owner | **UNKNOWN** | No |
| A4 Verify closure | Independent assurance reviewer (expanded probes) | **UNKNOWN** | No |
| A5 Dependent CRI | CRI program owner (assurance-completeness language) | **UNKNOWN** | No |
| Primary risk domain | Independent verification and closure; assurance completeness | | |

---

## Matrix summary

| ID | A1 | A2 | A3 | A4 | A5 | Any actual owner verified? |
|---|---|---|---|---|---|---|
| F-TB-IR-01 | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | **No** |
| F-TB-IR-02 | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | **No** |
| F-TB-IR-03 | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | **No** |
| F-TB-IR-04 | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | **No** |
| F-TB-IR-05 | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | **No** |
| F-TB-IR-06 | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | **No** |
| F-TB-IR-07 | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | **No** |
| F-TB-IR-08 | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | **No** |

### Outstanding organizational dependency

Until the organization names humans (or named committees) for A1–A5 per finding, every disposition remains **`PENDING_AUTHORITY`**. Tracker task ownership (RPQM-65 / RPQM-77 / Krutik Shah) is **not** treated as verified A3 risk-acceptance authority without an explicit mandate record.

**Escalation (decision execution):** RPQM-77 For Review → tracker owner to appoint A1–A5 → parent RPQM-65 if blocked. Contact of A1–A5 decision owners: **not performed** (owners unknown). See [`decision-execution-register.md`](./decision-execution-register.md).

## Interim restrictions (authority to enforce)

Until A2/A3 decisions exist, engineering documents **interim operational bounds** IR-INT-01…03. These are **not** risk acceptances. Enforcement assessment ([`interim-restriction-assurance.md`](./interim-restriction-assurance.md)): IR-INT-01 documentation-only; IR-INT-02 conditionally technical; IR-INT-03 helper-gated + policy; **none** production-verified. Do not remove without authorized A2/A3 decisions.
