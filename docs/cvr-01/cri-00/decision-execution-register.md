# CRI-00 Decision Execution Register

| Field | Value |
|---|---|
| Assignment | `CRI-00-DECISION-EXECUTION-01` + `CRI-00-ENFORCEMENT-ESCALATION-01` |
| Branch / HEAD | `main` / includes `52623ba`, `a204ef5`, `7c6b589` |
| Authority mapping | **`CRI_00_AUTHORITY_MAPPING_COMPLETE`** |
| Disposition | **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** |
| Engineering honesty | **`CRI_00_ENGINEERING_DISPOSITION_HONESTY_COMPLETE`** — [`engineering-disposition-honesty.md`](./engineering-disposition-honesty.md) |
| Independent review event | `ff9682c` — `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` (preserved) |
| Authority handoff | Project store `internal/cri-00-authority-resolution-01.md` |
| Companions | [`decision-authority-matrix.md`](./decision-authority-matrix.md) · [`approval-readiness.md`](./approval-readiness.md) · [`interim-restriction-assurance.md`](./interim-restriction-assurance.md) · [`interim-restriction-enforcement-assessment.md`](./interim-restriction-enforcement-assessment.md) · [`adversarial-restriction-probes.md`](./adversarial-restriction-probes.md) · [`rpqm-77-escalation-package.md`](./rpqm-77-escalation-package.md) · [`decision-dossiers.md`](./decision-dossiers.md) · [`residual-risk-disposition.md`](./residual-risk-disposition.md) |
| Risk acceptances | **0** |
| CRI-01…05 / Phase 3 | **Not authorized** |

## Owner identification states (normative)

| State | Meaning |
|---|---|
| `OWNER_UNKNOWN` | No evidence-backed human/committee holds the required authority |
| `OWNER_IDENTIFIED_UNVERIFIED` | A candidate name/role appears somewhere; mandate for this decision type is **not** verified |
| `OWNER_VERIFIED` | Named party + documented mandate for the specific authority (A1–A5) |
| `OWNER_CONTACTED` | Verified owner formally asked for a decision; durable contact record exists |
| `DECISION_RECEIVED` | Decision artifact meets § Approval evidence requirements below |

A role **description** alone never yields `OWNER_VERIFIED`.

### Organizational facts verified in this assignment

| Fact | Evidence | Implication |
|---|---|---|
| Tracker member “Krutik Shah” exists; owns RPQM-65 / RPQM-77 | Cursor Project tracker | **Escalation / appointment route** candidate only |
| Formal Security Assurance Lead / IAM / production service / CRI program appointments | **Not found** in `docs/`, no `CODEOWNERS`, no RACI charter | Decision owners remain `OWNER_UNKNOWN` |
| Written risk-acceptance charter | **Unavailable** | A3 cannot be assumed |
| This engineering agent contacted named A1–A5 owners | **No** | No `OWNER_CONTACTED` for decision authorities |
| Owner decisions received | **No** | No `DECISION_RECEIVED` |

**Escalation route (documented, not a fabricated owner):**

1. Primary: Cursor Project task **RPQM-77** (“CRI-00 residual disposition”) — status For Review; owner **Krutik Shah** (tracker) asked to **name and mandate** A1–A5 humans/committees, then record decisions.
2. Parent program: **RPQM-65** / RPQM-1 if RPQM-77 cannot appoint authorities.
3. Until appointments exist, every finding stays `OWNER_UNKNOWN` + `PENDING_AUTHORITY`.

Tracker ownership ≠ verified A3 risk-acceptance authority (unchanged from authority matrix).

### RPQM-77 escalation state (evidence-backed)

| Item | State |
|---|---|
| Formal package in-repo | [`rpqm-77-escalation-package.md`](./rpqm-77-escalation-package.md) |
| Ack lifecycle | **`PACKAGE_AUTHORED`** · submission **`SUBMISSION_UNVERIFIED`** |
| Tracker RPQM-77 | For Review; owner Krutik Shah (appointment route) |
| `HUMAN_ACKNOWLEDGED` / `OWNER_ASSIGNED` / `DECISION_RECEIVED` | **No** |
| Org readiness freeze | [`organizational-decision-readiness.md`](./organizational-decision-readiness.md) |
| External handoff | [`external-handoff-record.md`](./external-handoff-record.md) — `SUBMISSION_UNVERIFIED` |
| Decision intake | [`decision-intake-register.md`](./decision-intake-register.md) — 0 received |
| Invented deadline | **None** (no org SLA found) |

Documentation of a path ≠ human receipt. Silence ≠ approval.

### Interim restriction enforcement (lab vs production)

| ID | Classification | Lab probes | Production |
|---|---|---|---|
| IR-INT-01 | `PARTIALLY_TECHNICALLY_ENFORCED` | ARP-01 + elevation gate | Unavailable |
| IR-INT-02 | `PARTIALLY_TECHNICALLY_ENFORCED` | ARP-02/03/04/09 | Unavailable |
| IR-INT-03 | `PARTIALLY_TECHNICALLY_ENFORCED` | ARP-05/06 | Unavailable |

Full dossiers: [`interim-restriction-enforcement-assessment.md`](./interim-restriction-enforcement-assessment.md).

---

## Minimum approval evidence (any authoritative decision)

An informal chat message or engineering recommendation is **not** an authoritative risk decision. Required fields:

1. **Authenticated decision-maker identity** (named human or named committee; attributable).
2. **Verified decision authority** (which of A1–A5; mandate evidence).
3. **Finding identifier** + **exact review version** (`ff9682c` / F-TB-IR-NN).
4. **Explicit decision** (`REMEDIATION_REQUIRED` · `CONDITIONALLY_ALLOWED` · `ACCEPTED_RISK` · `PENDING_EVIDENCE` · restriction approval, etc.).
5. **Scope** of acceptance or restriction (environments, workflows, claim language).
6. **Rationale** and **threat assumptions**.
7. **Compensating controls** relied upon.
8. **Residual exposure** remaining after the decision.
9. **Reassessment triggers**.
10. **Timestamp** + **durable record** location (repo path or org system of record).
11. **Required independent verification** (A4) for closure claims.

Missing any of the above ⇒ decision must not be recorded as complete.

---

## Per-finding execution records

### F-TB-IR-01

| Field | Content |
|---|---|
| Original reviewer finding | REQUIRE alone ≠ broker gate; need SOCK∧REQUIRE. **Medium**. Source: IR pack @ `ff9682c` (**historical**) |
| Engineering recommendation | **RESTRICT** (IR-INT-02); lab **REMEDIATE** (REQUIRE fail-closed) shipped under CRI-00 honesty — not owner acceptance |
| Required decision authority | A1–A5 (ops/evidence custody; see matrix) |
| Owner identification state | **`OWNER_UNKNOWN`** (all A1–A5) |
| Contact / escalation state | A1–A5 not contacted (`OWNER_UNKNOWN`). Formal package: [`rpqm-77-escalation-package.md`](./rpqm-77-escalation-package.md); human ack **none** |
| Decision requested | Approve IR-INT-02 ops posture / acknowledge lab REMEDIATE; production verification; (discouraged) ACCEPT misconfig risk |
| Decision evidence | **None** |
| Interim restriction | **IR-INT-02** — `PARTIALLY_TECHNICALLY_ENFORCED` (REQUIRE fail-closed in lab; not production-verified) ([assurance](./interim-restriction-assurance.md)) |
| Current residual exposure | REQUIRE unset → sync local ingest still allowed; module-private broker-staging bypass (L-CRCR3-03; not exported on public options; public ingest strips smuggled bypass at runtime — N-CRCR7-01); prod config unverified |
| CRI-01 dependency | Integrity-trusted ingest needs REQUIRE/broker API + owner A5 |
| Next action | Appoint A2/A3; produce approval package per § Minimum evidence |
| Blocking org dependency | Named production + product-security owners |

### F-TB-IR-02

| Field | Content |
|---|---|
| Original reviewer finding | No SO_PEERCRED; HMAC token IPC. **Medium** |
| Engineering recommendation | **RESTRICT** token custody; conditional ACCEPT only with validated custody |
| Required decision authority | A1–A5 (architecture + custody) |
| Owner identification state | **`OWNER_UNKNOWN`** |
| Contact / escalation state | Not contacted. Escalation: RPQM-77 → security architecture + product security |
| Decision requested | Approve token-custody controls; peer-cred funding yes/no |
| Decision evidence | **None** |
| Interim restriction | None additional beyond custody hygiene already described in IR pack |
| Current residual exposure | Token-readable peer can call broker API |
| CRI-01 dependency | Bound by controls; ban false peer-cred claims |
| Next action | Appoint A2/A3; custody audit |
| Blocking org dependency | Named architecture + production owners |

### F-TB-IR-03

| Field | Content |
|---|---|
| Original reviewer finding | Broker UID/process can mutate evidence (TCB). **Medium** |
| Engineering recommendation | **ACCEPT** as **visible TCB** only with host controls + honest claims (owner must still approve) |
| Required decision authority | A1–A5 (architecture risk) |
| Owner identification state | **`OWNER_UNKNOWN`** |
| Contact / escalation state | Not contacted. Escalation: RPQM-77 → product security + security architecture |
| Decision requested | Formal TCB visibility acceptance **or** defer pending platform program |
| Decision evidence | **None** — recommendation ≠ `ACCEPTED_RISK` |
| Interim restriction | None invented; TCB visibility required in claims |
| Current residual exposure | Broker compromise fatal to evidence trust |
| CRI-01 dependency | No blanket block if TCB remains visible |
| Next action | Appoint A3; host-hardening attestation |
| Blocking org dependency | Named A3 with risk-acceptance mandate |

### F-TB-IR-04

| Field | Content |
|---|---|
| Original reviewer finding | Default sync ingest → app-mutable local artifacts. **Medium** |
| Engineering recommendation | **RESTRICT** — integrity-trusted paths require broker custody; lab elevation **GATE** shipped |
| Required decision authority | A1–A5 (evidence integrity; high A3 bar) |
| Owner identification state | **`OWNER_UNKNOWN`** |
| Contact / escalation state | Not contacted. Escalation: RPQM-77 → A2/A5 for IR-INT-01 |
| Decision requested | Approve IR-INT-01; reject integrity-trusted non-broker mode; acknowledge lab elevation gate |
| Decision evidence | **None** |
| Interim restriction | **IR-INT-01** — `PARTIALLY_TECHNICALLY_ENFORCED` (INTEGRITY_VERIFIED elevation gated; not production-verified) ([assurance](./interim-restriction-assurance.md)) |
| Current residual exposure | Same-UID mutable local artifacts when REQUIRE unset; `INTEGRITY_VERIFIED` now requires live broker-verified custody receipt (N-CRCR7-A1) or lab override — structured markers alone refuse. Residuals: token possession can forge receipts; same-UID broker TCB; production OS ACL not verified — **A1 cryptographic custody still not complete** |
| CRI-01 dependency | **Blocks integrity-trusted CRI-01** without broker scope / A5 |
| Next action | Appoint A2/A5; production verification of elevation gate / broker custody |
| Blocking org dependency | Named evidence-custody + CRI program owners |

### F-TB-IR-05

| Field | Content |
|---|---|
| Original reviewer finding | WebAuthn CI/test-mode injection path. **Medium** |
| Engineering recommendation | **RESTRICT** (IR-INT-03); lab **REMEDIATE** (NODE_ENV=production refuse) shipped — not owner acceptance |
| Required decision authority | A1–A5 (IAM + production) |
| Owner identification state | **`OWNER_UNKNOWN`** |
| Contact / escalation state | Not contacted. Escalation: RPQM-77 → IAM + production |
| Decision requested | Approve production test-mode prohibition / acknowledge lab REMEDIATE; env evidence |
| Decision evidence | **None** |
| Interim restriction | **IR-INT-03** — `PARTIALLY_TECHNICALLY_ENFORCED` (helpers refuse under NODE_ENV=production; not production-inventory-verified) |
| Current residual exposure | TEST_MODE=1 with non-production NODE_ENV; prod inventory unavailable |
| CRI-01 dependency | Blocks production authenticated-review capability if unrestricted / unverified |
| Next action | Appoint A2; production env scan + WebAuthn e2e before prod authn claims |
| Blocking org dependency | Named IAM + production owners |

### F-TB-IR-06

| Field | Content |
|---|---|
| Original reviewer finding | Software Ed25519 keys; no HSM. **Low** |
| Engineering recommendation | **ACCEPT** ops limitation with visibility **or** fund HSM (separate) |
| Required decision authority | A1–A5 (key custody) |
| Owner identification state | **`OWNER_UNKNOWN`** |
| Contact / escalation state | Not contacted. Escalation: RPQM-77 → product security |
| Decision requested | Accept software-key residual **or** REMEDIATE via HSM program |
| Decision evidence | **None** |
| Interim restriction | None beyond honest labeling |
| Current residual exposure | Host compromise may forge attestations |
| CRI-01 dependency | No material block if residual visible |
| Next action | Appoint A3; key-custody policy |
| Blocking org dependency | Named product-security owner |

### F-TB-IR-07

| Field | Content |
|---|---|
| Original reviewer finding | Windows OS isolation / named pipes not implemented. **Low** |
| Engineering recommendation | **RESTRICT** claims to Linux; ACCEPT platform gap |
| Required decision authority | A1–A5 (platform) |
| Owner identification state | **`OWNER_UNKNOWN`** |
| Contact / escalation state | Not contacted. Escalation: RPQM-77 → product owner + product security |
| Decision requested | Approve Linux-only isolation production claims |
| Decision evidence | **None** |
| Interim restriction | Platform claim restriction (documentation) |
| Current residual exposure | Windows unsupported for TB-1 isolation |
| CRI-01 dependency | No material Linux CRI-01 block |
| Next action | Appoint A2/A3 platform decision |
| Blocking org dependency | Named product owner |

### F-TB-IR-08

| Field | Content |
|---|---|
| Original reviewer finding | Partial X3/X8/X11/X12 coverage. **Low** |
| Engineering recommendation | **DEFER_PENDING_EVIDENCE** for completeness claims |
| Required decision authority | A1–A5 (assurance coverage) |
| Owner identification state | **`OWNER_UNKNOWN`** |
| Contact / escalation state | Not contacted. Escalation: RPQM-77 → product security + assurance |
| Decision requested | Accept gap with visibility **or** authorize probe expansion |
| Decision evidence | **None** |
| Interim restriction | No “full matrix closed” claims |
| Current residual exposure | Untested choreography uncertainty |
| CRI-01 dependency | No blanket block if gaps visible |
| Next action | Appoint A3; optionally A1/A4 for probes |
| Blocking org dependency | Named product-security / assurance owners |

### Execution rollup

| ID | Owner state | Contacted? | Decision | Interim | Org blocker |
|---|---|---|---|---|---|
| F-TB-IR-01 | `OWNER_UNKNOWN` | No | None | IR-INT-02 (conditional tech) | A2/A3 names |
| F-TB-IR-02 | `OWNER_UNKNOWN` | No | None | — | A2/A3 names |
| F-TB-IR-03 | `OWNER_UNKNOWN` | No | None | Visibility | A3 mandate |
| F-TB-IR-04 | `OWNER_UNKNOWN` | No | None | IR-INT-01 (docs only) | A2/A5 names |
| F-TB-IR-05 | `OWNER_UNKNOWN` | No | None | IR-INT-03 (helper/policy) | IAM + prod names |
| F-TB-IR-06 | `OWNER_UNKNOWN` | No | None | Visibility | A3 mandate |
| F-TB-IR-07 | `OWNER_UNKNOWN` | No | None | Platform claims | Product owner |
| F-TB-IR-08 | `OWNER_UNKNOWN` | No | None | Completeness claims | A3 / assurance |

**Escalation candidate (not decision owner):** Krutik Shah via RPQM-77 — state for **appointment authority** only: `OWNER_IDENTIFIED_UNVERIFIED` (tracker task owner; no risk-acceptance charter on file).

---

## CRI-01 capability dependency boundary (mapped to enforcement evidence)

Not an authorization. Separability judged against **actual** IR-INT classifications (lab only; prod unavailable).

| CRI-01 activity | Separable from unresolved trust boundaries? | Depends on | Enforcement evidence binding | Status |
|---|---|---|---|---|
| Research ingestion using **explicitly untrusted / quarantined** inputs | **Yes** (technically), if labeled non-authoritative | IR-INT-01 policy honesty | ARP-01 shows local path exists — must not claim integrity trust | Unauthorized; **could be proposed** under A5 later |
| Provenance preservation on quarantined inputs | **Yes**, if no integrity-trusted upgrade | Docs / labeling | No prod verification of labeling controls | Unauthorized |
| Mathematical analysis **without** trusted organizational conclusions | **Yes** (technically) on synthetic/local fixtures | Claim discipline | Independent of REQUIRE gate if no trusted ingest | Unauthorized; proposal-only |
| Integrity-trusted evidence processing | **No** | Broker custody + IR-INT-01/02 | IR-INT-01/02 `PARTIALLY_TECHNICALLY_ENFORCED` (lab); not production-verified | **Must remain disabled** |
| Authenticated expert review (production) | **No** for prod claims | Real WebAuthn; IR-INT-03 | ARP-06: helpers **refuse** under NODE_ENV=production (lab); prod inventory unverified | **Must remain disabled** |
| Organizational risk determination | **No** | A3 decisions + A5 | Owners `OWNER_UNKNOWN` | **Disabled** |
| Production-facing recommendations | **No** | Prod authz + verified restrictions | Production evidence **unavailable** | **Disabled** |
| CRI-02…05 / Phase 3 | — | — | — | **Unauthorized** |

### Possible future limited authorization (separate decision)

A narrowly scoped CRI-01 authorization **might** be considered later **without** accepting every residual **if** A2 decides IR-INT-01…03 posture with eyes open to **lab-only PARTIAL** enforcement (not production-verified), integrity-trusted paths require broker custody, production authn is out of scope or IR-INT-03 production-verified, residuals F-TB-IR-03/06/08 stay visible, and **A5 explicitly approves** that narrow scope.

**This assignment does not grant that authorization.**

---

## Truthful incomplete status

| Item | Status |
|---|---|
| Decision-execution paths documented | **Yes** |
| Actual owners verified | **No** — all `OWNER_UNKNOWN` |
| RPQM-77 formal package authored | **Yes** |
| RPQM-77 human acknowledgment / decisions | **No** |
| IR-INT classifications explicit | **Yes** (all three `PARTIALLY_TECHNICALLY_ENFORCED` in lab; none production-verified) |
| Engineering honesty status | **`CRI_00_ENGINEERING_DISPOSITION_HONESTY_COMPLETE`** (pack current-tense reconciled; not self-approved) |
| Adversarial probes recorded | **Yes** (ARP-01…10; lab only) |
| Production verification | **Unavailable** |
| CRI-01 dependencies mapped to enforcement evidence | **Yes** |
| CRI-00 residual disposition complete | **No** — `CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE` |
| Unauthorized risk acceptance | **None** |

### Remaining approval requirements (exact)

1. Human acknowledgment of [`rpqm-77-escalation-package.md`](./rpqm-77-escalation-package.md).
2. Name A1–A5 humans/committees with mandate evidence.
3. Dated decision artifacts meeting § Minimum evidence for F-TB-IR-01…08.
4. A4 verification for any claimed closure.
5. A2 acknowledgment of IR-INT-01…03 **with** production config evidence **or** explicit acceptance of documentation-only / partial enforcement + monitoring plan.
6. Separate A5 package before any CRI-01 authorization.
