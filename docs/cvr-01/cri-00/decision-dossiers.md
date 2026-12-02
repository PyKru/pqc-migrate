# CRI-00 Decision Dossiers — F-TB-IR-01…08

| Field | Value |
|---|---|
| Assignment | `CRI-00-FORMAL-DISPOSITION-01` |
| Document type | Security-governance decision dossiers |
| Baseline branch | `main` |
| Roadmap tip (verified) | `96394a4` |
| Independent review event | `ff9682c` |
| Independent verdict | `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` |
| Authoritative finding source | `docs/cvr-01/phase-2-trust-boundary-independent-review/findings-and-limitations.md` |
| Probe evidence | `docs/cvr-01/phase-2-trust-boundary-independent-review/probes/` |
| Disposition rollup | [`residual-risk-disposition.md`](./residual-risk-disposition.md) |
| CRI-00 completion status | **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** |
| Engineering honesty | **`CRI_00_ENGINEERING_DISPOSITION_HONESTY_COMPLETE`** (lab IR-INT gates; not org complete) — [`engineering-disposition-honesty.md`](./engineering-disposition-honesty.md) |
| Implementation / Phase 3 | **Not authorized** (honesty remediations for IR-INT-01…03 only) |

## Governance rules applied

- Engineering may **recommend** REMEDIATE / RESTRICT / ACCEPT / DEFER_PENDING_EVIDENCE.
- Engineering **must not** impersonate an authorized risk owner.
- An unapproved recommendation is **not** an accepted risk.
- IR pack labels such as “Accepted residual” mean residual visibility in the verified-with-limitations review — **not** CRI-00 formal `ACCEPTED_RISK`.
- Allowed decision outcomes: `REMEDIATION_REQUIRED` · `CONDITIONALLY_ALLOWED` · `ACCEPTED_RISK` · `PENDING_EVIDENCE` · `PENDING_AUTHORITY`.
- This document records **PENDING_AUTHORITY** for all eight findings until an authorized owner records approval evidence.
- **Historical vs current:** “Exact wording” / original probes cite **`ff9682c`**. Current-tip runtime state is stated under **Current tip technical state** (REQUIRE fail-closed; INTEGRITY_VERIFIED elevation gated; WebAuthn helpers refuse under `NODE_ENV=production`).

## Common CRI-01 trust assumptions (evaluation lens)

Used for dependency analysis in each dossier:

1. Source provenance
2. Evidence integrity
3. Reviewer identity and authorization
4. Attestation subject binding
5. Historical decision integrity
6. Downstream visibility of unresolved trust conditions
7. Accurate representation of assurance limitations

---

# Dossier F-TB-IR-01

## Exact finding and severity

| Field | Content |
|---|---|
| Finding ID | F-TB-IR-01 |
| Severity | **Medium** (independent review) |
| IR pack status label | Accepted limitation |
| Exact wording | `CVR_BROKER_REQUIRE=1` alone does not block sync local ingest; enforcement is `CVR_EVIDENCE_BROKER_SOCK && CVR_BROKER_REQUIRE=1`. Docs that imply REQUIRE alone can overstate the gate. Operators must set both. |

## Original reproduction evidence (**historical @ `ff9682c`**)

| Evidence | Detail |
|---|---|
| Probe | BYPASS-02 (`probe-results.json` / `.md`) @ `ff9682c` |
| Observed (**historical**) | `requireAloneBlocked: false`; actual `ALLOWED — code gates on SOCK && REQUIRE` |
| Contrasting probe | BYPASS-03: SOCK + REQUIRE blocks sync ingest (`actual: blocked`) |
| Code path (**historical**) | `cvr/research/ingest.ts` gated on `CVR_EVIDENCE_BROKER_SOCK && CVR_BROKER_REQUIRE === "1"` |
| Unavailable | Operator deployment configs in production environments — **unavailable**; obtain via environment inventory / ops audit |

## Current tip technical state (post–CRI-00 honesty)

| Evidence | Detail |
|---|---|
| Sync gate (**current**) | `CVR_BROKER_REQUIRE=1` alone fails closed on sync `ingestResearchArtifact` |
| Broker API | Still requires SOCK + token; custody path stages via **module-private** ingest (public `IngestResearchOptions` no longer exposes `allowDespiteBrokerRequire`; public ingest strips smuggled bypass at runtime — N-CRCR7-01) |
| Lab probe | ARP-02: REQUIRE-alone **blocked** (PASS under honesty remediation) |
| Production | **Not verified** (ARP-10 UNAVAILABLE) |

## Affected trust boundary and security property

- Boundary: optional broker enforcement vs sync local ingest
- Property: **evidence integrity** assumptions under “broker required” configuration

## Threat actor and required capabilities

- Actor: operator/misconfiguration, or attacker benefiting from weaker-than-intended custody
- Capabilities (**current tip**): clear/omit REQUIRE and use sync local ingest; module-private staging path remains inside broker custody API (L-CRCR3-03 residual)

## Preconditions and exploitability

- Precondition (**historical @ `ff9682c`**): sync ingest used; REQUIRE=1 without SOCK → local write allowed
- Precondition (**current tip**): REQUIRE=1 → sync ingest **blocked**; exploitability for REQUIRE-alone misconfig **reduced in lab**
- Residual: REQUIRE unset → local mutable path remains (couples to F-TB-IR-04)

## Impact and realistic attack consequences

- Historical: operators believed broker was forced while REQUIRE-alone allowed local mutable artifacts
- Current tip: REQUIRE posture fails closed on sync path; residual exposure is REQUIRE-unset / lab-override / in-process bypass

## Existing mitigations

- **Current tip:** REQUIRE fail-closed on sync ingest (CRI-00 honesty REMEDIATE)
- `ingestResearchArtifactWithBrokerCustody` for explicit broker path
- Historical SOCK∧REQUIRE gate recorded @ `ff9682c` (preserved; superseded for current-tense claims)

## Residual exposure

REQUIRE unset → local mutable artifacts remain. Production config of REQUIRE **unverified**. Module-private broker-staging bypass remains (L-CRCR3-03 PARTIAL; not exported on public options).

## Technical recommendation

**RESTRICT** (ops) + engineering **REMEDIATE** (REQUIRE fail-closed) **shipped in lab** — owner must still approve ops posture / production verification. Not `ACCEPTED_RISK`.

Proposed decision outcome if approved: `CONDITIONALLY_ALLOWED` when ops keep REQUIRE (or broker custody API) for integrity-trusted workloads; A4 production verification still required for closure claims.

## Remediation or compensating-control requirements

- Ops: keep REQUIRE set (or broker custody API) for “broker required” / integrity-trusted workloads
- Docs: state exact current gate predicate (REQUIRE fail-closed)
- Lab code REMEDIATE: **done** under CRI-00 honesty; production inventory + A4 still outstanding

## Evidence required for closure

- Documented ops policy matching current code gate
- Re-probe under target policy + **production** env evidence
- A4 independent verification of honesty remediations

## Independent reverification requirements

Config/enforcement probe + doc consistency review (separate from implementer if stronger assurance desired).

## CRI-01 dependency consequences

| Assessment | Rationale |
|---|---|
| **Requires documented operational restriction** for integrity-trusted CRI-01 | REQUIRE unset still allows local mutable ingest (#2) |
| Does **not** block all CRI-01 work if broker custody / REQUIRE is mandatory and verified | Provenance/integrity can hold under REQUIRE + broker API |
| Blocks “integrity-trusted” CRI-01 capability if non-broker sync ingest is relied upon | Same as F-TB-IR-04 coupling |

## Decision authority and approval state

| Field | Value |
|---|---|
| Technical recommendation | RESTRICT (+ optional REMEDIATE under separate auth) |
| Decision owner role | Security Assurance Lead + CVR product owner |
| Actual owner identified? | **No named approving individual recorded** |
| Approval received? | **No** |
| Approval evidence / date | **Unavailable** |
| Current decision status | **`PENDING_AUTHORITY`** |

---

# Dossier F-TB-IR-02

## Exact finding and severity

| Field | Content |
|---|---|
| Finding ID | F-TB-IR-02 |
| Severity | **Medium** |
| IR pack status label | Accepted residual |
| Exact wording | No SO_PEERCRED; IPC trusts HMAC deployment token. Token-readable same-UID peer can call broker API; object mutation still denied by FS ownership when store is `0700` `cvr-evidence`. |

## Original reproduction evidence

| Evidence | Detail |
|---|---|
| Probe LIM-02 | `actual: HMAC-only as documented`; no getPeerCredential in broker server |
| Probe PRE-01 | SO_PEERCRED residual documented |
| Probes BROKER-01/02 | Unauthenticated / forged MAC rejected (token still required) |
| Probes OS-01 | App UID cannot write objects under `0700` cvr-evidence ownership |
| Unavailable | Production token custody audit (secret store ACLs, process env exposure) — **unavailable**; obtain via ops security review |

## Affected trust boundary and security property

- Boundary: App ↔ broker IPC authentication
- Properties: broker API authorization; **trust-boundary enforcement** (caller auth). Object mutation still gated by FS ownership.

## Threat actor and required capabilities

- Actor: same-UID sibling / compromised app peer that can read broker token
- Capabilities: read token; open UDS; call broker ops

## Preconditions and exploitability

- Token readable by attacker process
- Exploitability: **Medium** given shared UID/env leakage; **Low** if token is isolated secret

## Impact and realistic attack consequences

- Broker API abuse (stage/commit/inspect/open snapshot)
- Direct filesystem object mutation still denied without broker UID (OS-01)
- Integrity risk rises if attacker can commit attacker-chosen bytes via broker

## Existing mitigations

- HMAC request MAC; forged token rejected (BROKER-02)
- Store ownership `0700` cvr-evidence (OS-01/OS-02)
- Documented residual (no false peer-cred claim)

## Residual exposure

Token theft ⇒ broker API access.

## Technical recommendation

**ACCEPT** only with validated token-custody controls; otherwise **RESTRICT** (harden token handling) / future **REMEDIATE** (SO_PEERCRED/native helper) under separate authorization.

## Remediation or compensating-control requirements

- Token not in world-readable files; secret store; process isolation
- Optional peer-cred helper (separate authorization)
- Keep FS ownership controls

## Evidence required for closure

- Token custody validation report
- Optional peer-cred design + independent IPC re-probe

## Independent reverification requirements

IPC adversarial suite + token custody review.

## CRI-01 dependency consequences

| Assessment | Rationale |
|---|---|
| **Can be bounded by compensating controls** for CRI-01 | Evidence integrity for committed objects still relies on broker TCB + FS; token custody is operational |
| Does not block all CRI-01 if token custody is enforced and visible | Assumptions #2 and #6 |
| Material if CRI-01 claims OS-peer-authenticated IPC | Would be inaccurate (#7) |

## Decision authority and approval state

| Field | Value |
|---|---|
| Technical recommendation | RESTRICT / conditional ACCEPT with token custody |
| Decision owner role | Security Assurance Lead |
| Actual owner identified? | **No** |
| Approval received? | **No** |
| Approval evidence / date | **Unavailable** |
| Current decision status | **`PENDING_AUTHORITY`** |

---

# Dossier F-TB-IR-03

## Exact finding and severity

| Field | Content |
|---|---|
| Finding ID | F-TB-IR-03 |
| Severity | **Medium** |
| IR pack status label | Accepted residual (TCB) |
| Exact wording | Compromised broker UID/process can mutate evidence. Not a defect vs claims — must remain visible. |

## Original reproduction evidence

| Evidence | Detail |
|---|---|
| Probe OS-03 | `cvr-evidence` write to objects succeeds (`status=0`) — expected TCB residual |
| Probe PRE-02 | Broker UID compromise residual documented |
| Review text | `broker-tcb-review.md`: broker is new TCB; no claim of self-protection |
| Unavailable | Production host hardening attestation for broker host — **unavailable**; obtain via platform security review |

## Affected trust boundary and security property

- Boundary: broker process / `cvr-evidence` UID as TCB
- Properties: **evidence authenticity** and **integrity** under broker compromise

## Threat actor and required capabilities

- Actor: attacker with broker process or UID compromise (or root)
- Capabilities: write/replace objects and manifests as store owner

## Preconditions and exploitability

- Requires privilege beyond ordinary app UID
- Exploitability: **Low for ordinary app compromise**; **High once broker UID compromised**

## Impact and realistic attack consequences

Full evidence mutation; any downstream research/CRI conclusions bound to that evidence become untrustworthy.

## Existing mitigations

- Least-privilege broker design (narrow ops)
- Honest threat model (no false immunity claims)
- App/worker write denial verified (OS-01/OS-02)

## Residual exposure

Broker compromise ⇒ evidence compromise.

## Technical recommendation

**ACCEPT** as inherent TCB class **only** with explicit visibility (#6/#7) and host-hardening compensating controls; never claim elimination. Future hardware roots of trust = separate authorization.

Proposed outcome if approved: `ACCEPTED_RISK` (TCB residual) **or** remain visible `CONDITIONALLY_ALLOWED` under documented host controls — **owner decision required**.

## Remediation or compensating-control requirements

- Host hardening, monitoring, audit JSONL review
- Never assert broker-compromise immunity in CRI claims

## Evidence required for closure (for ACCEPTED_RISK)

- Owner approval with rationale, threat model, controls, residual exposure, reassessment trigger
- Confirmation CRI docs retain TCB visibility

## Independent reverification requirements

Threat-model consistency review; optional host control audit.

## CRI-01 dependency consequences

| Assessment | Rationale |
|---|---|
| **No material dependency that blocks CRI-01** *if* CRI-01 correctly states broker is TCB | Scientific work can proceed under documented trust anchor |
| **Blocks** any CRI-01 claim that evidence remains trustworthy under broker compromise | Would violate #2/#7 |
| Must remain **downstream-visible** | Assumption #6 |

## Decision authority and approval state

| Field | Value |
|---|---|
| Technical recommendation | ACCEPT as visible TCB residual (with controls) |
| Decision owner role | Principal Cryptographic Systems Architect + Security Assurance Lead |
| Actual owner identified? | **No** |
| Approval received? | **No** |
| Approval evidence / date | **Unavailable** |
| Current decision status | **`PENDING_AUTHORITY`** |

---

# Dossier F-TB-IR-04

## Exact finding and severity

| Field | Content |
|---|---|
| Finding ID | F-TB-IR-04 |
| Severity | **Medium** |
| IR pack status label | Accepted residual |
| Exact wording | Default sync ingest without broker leaves app-mutable case-local artifacts (same-UID residual for non-broker deployments). |

## Original reproduction evidence

| Evidence | Detail |
|---|---|
| Probe BYPASS-01 | Local artifact path mutable under app: `mutable=true` with concrete case artifact path recorded |
| Probe PRE-03 | Optional broker / local ingest residual documented |
| Contrast | OS-01 denies writes to broker-protected objects store |
| Unavailable | Inventory of which environments currently use non-broker ingest — **unavailable**; obtain via deployment inventory |

## Affected trust boundary and security property

- Boundary: same-UID evidence mutation (non-broker mode)
- Property: **evidence integrity** (historical M3 class)

## Threat actor and required capabilities

- Actor: compromised application / same-UID sibling
- Capabilities: rewrite local artifact files after ingest

## Preconditions and exploitability

- Broker not used; sync local ingest path
- Exploitability: **High** in that mode (probe demonstrated mutability)

## Impact and realistic attack consequences

Substitution/TOCTOU against local artifacts; integrity-trusted conclusions become unsafe.

## Existing mitigations

- Broker custody path + **current tip** REQUIRE fail-closed on sync ingest
- **Current tip:** `elevateSourceTrust(…, INTEGRITY_VERIFIED)` refuses without structured broker custody markers (`evidence-broker-custody` + broker-shaped `brokerEvidenceId=evd-[0-9a-f]{32}`) unless `CRI_IR_INT_01_LAB_OVERRIDE=1` — `NODE_ENV=test` is **not** an automatic override (IR-INT-01 PARTIAL; L-CRCR3-02/04 + N-CRCR7-02 hardened)
- Integrity gate / digest checks on disclosed paths (still race-prone if bytes mutable under same UID — broker mode is the intended hardening)

## Current tip technical state (post–CRI-00 honesty)

| Item | State |
|---|---|
| Local sync path | Still available when REQUIRE unset (ARP-01) |
| INTEGRITY_VERIFIED elevation | **Gated** without broker / lab override |
| Classification | `PARTIALLY_TECHNICALLY_ENFORCED` (lab; not production-verified) |
| Historical @ `ff9682c` | Documentation-only IR-INT-01 posture — preserved as pre-remediation |

## Residual exposure

Same-UID mutation of local artifacts in non-broker deployments; structured broker markers required (soft `/broker/i` spoof refused; non-broker-shaped ids refused — N-CRCR7-02) but in-process store mutation can still attach well-formed markers without live broker verify (L-CRCR3-02 / N-CRCR7-02 — PARTIAL, not cryptographic custody / A1 complete).

## Technical recommendation

**RESTRICT**: integrity-trusted CRI/research workloads **must** use broker custody. Non-broker mode only for explicitly untrusted/dev scopes. Elevation **GATE** shipped in lab — owner must still approve.

## Remediation or compensating-control requirements

- Mandate broker for integrity-trusted CRI-01
- Document non-broker mode as non-authoritative for integrity
- Lab elevation gate: **done** under CRI-00 honesty; optional future remove/default-deny sync local path (separate A1)

## Evidence required for closure

- Written scope restriction + config enforcement evidence
- Re-probe showing integrity-trusted path cannot use mutable local artifacts

## Independent reverification requirements

OS + ingest-path probes under proposed CRI-01 configuration.

## CRI-01 dependency consequences

| Assessment | Rationale |
|---|---|
| **Blocks integrity-trusted CRI-01 capability** without broker custody or equivalent | Directly impacts evidence integrity (#2) and provenance trust (#1) |
| Does **not** block all CRI-01 if restricted to broker-required (or explicitly untrusted) scope | Dependency-based, not blanket |
| **Requires documented operational restriction** | Mandatory for safe CRI-01 authorization later |

## Decision authority and approval state

| Field | Value |
|---|---|
| Technical recommendation | RESTRICT |
| Decision owner role | Security Assurance Lead + CRI program owner |
| Actual owner identified? | **No** |
| Approval received? | **No** |
| Approval evidence / date | **Unavailable** |
| Current decision status | **`PENDING_AUTHORITY`** |

---

# Dossier F-TB-IR-05

## Exact finding and severity

| Field | Content |
|---|---|
| Finding ID | F-TB-IR-05 |
| Severity | **Medium** |
| IR pack status label | Accepted residual |
| Exact wording | WebAuthn CI/test-mode injection path; production must use SimpleWebAuthn verify with real authenticator responses. |

## Original reproduction evidence

| Evidence | Detail |
|---|---|
| Probe PRE-04 | WebAuthn test-mode residual documented |
| Probe suite | Independent probes set `CVR_IDENTITY_TEST_MODE=1` and use `injectVerifiedCredentialForTest` / `markVerifiedForTest` |
| WA-01/WA-02 | Assurance elevation / revocation exercised under test mode |
| Unavailable | Production runtime env audit proving test mode unset — **unavailable**; obtain via deployment config scan |
| Unavailable | Full browser authenticator e2e against SimpleWebAuthn finish path in production-like env — **unavailable** in IR pack; obtain via dedicated WebAuthn e2e review |

## Affected trust boundary and security property

- Boundary: reviewer authentication assurance
- Properties: **reviewer identity**, authenticated review validity

## Threat actor and required capabilities

- Actor: anyone who can enable test mode or call test injection APIs in a “production” process
- Capabilities: set `CVR_IDENTITY_TEST_MODE=1`; inject credentials

## Preconditions and exploitability

- Test mode enabled outside tests
- Exploitability: **Critical if enabled in prod**; **N/A if hard-refused**

## Impact and realistic attack consequences

Forged `WEBAUTHN_VERIFIED` / false `AUTHENTICATED_HUMAN` attestations.

## Existing mitigations

- Test helpers refuse outside test mode (code intent)
- **Current tip:** helpers also refuse when `NODE_ENV=production` even if `CVR_IDENTITY_TEST_MODE=1` (CRI-00 honesty REMEDIATE; historical ARP-06 allow @ prior tip preserved as pre-remediation evidence)
- IR/docs require production real authenticator path
- Legacy claimed path remains distinct (ATT-01)

## Current tip technical state (post–CRI-00 honesty)

| Item | State |
|---|---|
| TEST_MODE unset | Helpers refuse (ARP-05) |
| TEST_MODE=1 + `NODE_ENV=production` | Helpers **refuse** (ARP-06 remediated) |
| Classification | `PARTIALLY_TECHNICALLY_ENFORCED` (lab; production inventory unverified) |
| Residual bypass | Non-production NODE_ENV with TEST_MODE=1 |

## Residual exposure

Test-mode misuse when `NODE_ENV` is not `production`; production env inventory still **unavailable**.

## Technical recommendation

**RESTRICT**: production must refuse test mode; authenticated-review claims require real WebAuthn verify path. Engineering **REMEDIATE** (NODE_ENV=production refuse) **shipped in lab** — owner must still approve ops posture / prod verification.

## Remediation or compensating-control requirements

- Lab NODE_ENV=production refuse: **done** under CRI-00 honesty
- Deployment policy / CI-only test mode
- Production WebAuthn e2e evidence before strong auth claims

## Evidence required for closure

- Config scan: test mode absent in prod
- Optional independent WebAuthn e2e with real authenticator

## Independent reverification requirements

Production config probe + WebAuthn e2e (when claimed).

## CRI-01 dependency consequences

| Assessment | Rationale |
|---|---|
| **Blocks CRI-01 authenticated human-review capability** if test mode reachable or used for “production” attestations | Impacts #3 and #4 |
| Does **not** block mathematical modeling work that does not claim production authenticated review | Capability-scoped |
| **Requires documented operational restriction** | Test mode CI-only |

## Decision authority and approval state

| Field | Value |
|---|---|
| Technical recommendation | RESTRICT |
| Decision owner role | Security Assurance Lead |
| Actual owner identified? | **No** |
| Approval received? | **No** |
| Approval evidence / date | **Unavailable** |
| Current decision status | **`PENDING_AUTHORITY`** |

---

# Dossier F-TB-IR-06

## Exact finding and severity

| Field | Content |
|---|---|
| Finding ID | F-TB-IR-06 |
| Severity | **Low** |
| IR pack status label | Accepted |
| Exact wording | Software Ed25519 keys only; no HSM/hardware claim. |

## Original reproduction evidence

| Evidence | Detail |
|---|---|
| Probe LIM-01 | `hardwareBacked:false` present in `cvr/identity/keys.ts` |
| Review / key-management docs | Software-protected keys; no HSM claim |
| Unavailable | Org key-custody policy decision / HSM availability — **unavailable**; obtain via security architecture decision |

## Affected trust boundary and security property

- Boundary: attestation signing key custody
- Property: **attestation validity** under host compromise

## Threat actor and required capabilities

- Actor with host filesystem access to key material
- Capabilities: read software private key; forge attestations

## Preconditions and exploitability

- Software keys on disk; host compromise
- Exploitability: **Medium given host compromise**; not demonstrated as remote-only

## Impact and realistic attack consequences

Forged review attestations if keys stolen; historical verify may still need revocation handling.

## Existing mitigations

- Mode `0600` key files; `hardwareBacked: false` honesty
- Key revoke → `REVOKED_SIGNING_KEY` (ATT-06)

## Residual exposure

Software key theft under host compromise.

## Technical recommendation

**ACCEPT** as operational limitation **with** honest labeling and host controls; HSM only if separately authorized (**REMEDIATE** path).

## Remediation or compensating-control requirements

- Host hardening; key permissions; revocation procedures
- No HSM claims without implementation

## Evidence required for closure

- Owner acceptance package **or** HSM integration + independent review

## Independent reverification requirements

Key-custody review; if HSM later, full attestation suite.

## CRI-01 dependency consequences

| Assessment | Rationale |
|---|---|
| **Operational limitation**; can bound CRI-01 with honest key-custody claims | Does not block math foundation work |
| Blocks claims of hardware-backed attestation | Assumption #7 |
| Authenticated review still usable if software-key residual is visible | #3/#4 with #6 |

## Decision authority and approval state

| Field | Value |
|---|---|
| Technical recommendation | ACCEPT (visible operational limitation) |
| Decision owner role | Security Assurance Lead |
| Actual owner identified? | **No** |
| Approval received? | **No** |
| Approval evidence / date | **Unavailable** |
| Current decision status | **`PENDING_AUTHORITY`** |

---

# Dossier F-TB-IR-07

## Exact finding and severity

| Field | Content |
|---|---|
| Finding ID | F-TB-IR-07 |
| Severity | **Low** |
| IR pack status label | Accepted |
| Exact wording | Windows OS isolation / named pipes not implemented. |

## Original reproduction evidence

| Evidence | Detail |
|---|---|
| Platform docs | `docs/cvr-01/phase-2-trust-boundary-elimination/platform-limitations.md` — Windows unsupported for TB-1 isolation |
| IR findings | F-TB-IR-07 |
| Probes OS-01…03 | Executed on Linux with real UIDs — **not** Windows evidence |
| Unavailable | Any Windows named-pipe design/tests — **unavailable / not implemented**; obtain only if Windows support is separately authorized |

## Affected trust boundary and security property

- Boundary: OS identity isolation on Windows
- Property: trust-boundary enforcement on unsupported platform

## Threat actor and required capabilities

- N/A on unsupported platform if claims correctly exclude Windows
- Risk is **false platform assurance**, not a Linux exploit

## Preconditions and exploitability

- Claiming Windows isolation without implementation
- Exploitability of false claim: documentation/process failure

## Impact and realistic attack consequences

Unsupported deployment with overstated isolation guarantees.

## Existing mitigations

- Explicit unsupported documentation
- Linux-tested isolation probes

## Residual exposure

Windows isolation not available.

## Technical recommendation

**ACCEPT** as operational platform limitation; **RESTRICT** deployments: no Windows production isolation claims.

## Remediation or compensating-control requirements

- Platform matrix in CRI/CVR claims
- Windows support only under separate authorization + independent review

## Evidence required for closure

- Owner acceptance of Linux-only isolation **or** Windows implementation + review

## Independent reverification requirements

Platform matrix review; Windows suite if ever implemented.

## CRI-01 dependency consequences

| Assessment | Rationale |
|---|---|
| **No material dependency on CRI-01** if CRI-01 targets Linux-only (or does not claim OS isolation on Windows) | Operational limitation |
| Blocks Windows-hosted integrity-trusted CRI-01 relying on TB-1 OS isolation | Platform gap |

## Decision authority and approval state

| Field | Value |
|---|---|
| Technical recommendation | ACCEPT / RESTRICT (Linux-only claims) |
| Decision owner role | CVR product owner |
| Actual owner identified? | **No** |
| Approval received? | **No** |
| Approval evidence / date | **Unavailable** |
| Current decision status | **`PENDING_AUTHORITY`** |

---

# Dossier F-TB-IR-08

## Exact finding and severity

| Field | Content |
|---|---|
| Finding ID | F-TB-IR-08 |
| Severity | **Low** |
| IR pack status label | Accepted |
| Exact wording | Partial coverage of X3/X8/X11/X12 choreography (streaming races, full IdP rotation matrix, multi-process restart, end-to-end demo script) relative to the full assignment matrix. |

## Original reproduction evidence

| Evidence | Detail |
|---|---|
| IR findings | F-TB-IR-08 wording as above |
| TBEAR limitations | Partial X3/X8/X11/X12 called out |
| Probe set | 43 probes cover many broker/OIDC/attestation cases; **do not** claim full X3/X8/X11/X12 choreography |
| Unavailable | Completed X3 streaming-race, X8 full IdP rotation matrix, X11 multi-process restart, X12 full-chain demo scripts as independent artifacts — **unavailable**; obtain via separately authorized probe expansion |

## Affected trust boundary and security property

- Boundary: assurance completeness
- Property: residual uncertainty in untested edge choreography (not a demonstrated break of passed probes)

## Threat actor and required capabilities

- Speculative: defects only in untested races/rotation/restart paths
- No concrete exploit demonstrated in IR pack for these gaps

## Preconditions and exploitability

- Unknown unknowns in untested scenarios
- Exploitability: **Unknown** — mark as coverage gap, not confirmed vulnerability

## Impact and realistic attack consequences

Possible undetected defects; overstatement of assurance completeness if gaps hidden.

## Existing mitigations

- 43/43 independent probes on core broker/OS/OIDC/attestation properties
- Gaps explicitly documented

## Residual exposure

Coverage incompleteness vs full assignment matrix.

## Technical recommendation

**DEFER_PENDING_EVIDENCE** for full matrix closure; **ACCEPT** coverage gap as operational assurance limitation **only** with visibility — owner choice. Prefer documenting as `PENDING_EVIDENCE` for expanded probes before stronger completeness claims.

## Remediation or compensating-control requirements

- Keep gaps visible in CRI claims
- Authorize probe expansion for X3/X8/X11/X12 as needed

## Evidence required for closure

- Expanded independent probes for named scenarios **or** owner acceptance of residual coverage gap with reassessment trigger

## Independent reverification requirements

Expanded probe set execution + results pack.

## CRI-01 dependency consequences

| Assessment | Rationale |
|---|---|
| **No material dependency that blocks CRI-01** if limitations remain visible | Assumption #7 |
| Blocks claims of “complete adversarial matrix closure” | Completeness narrative |
| Prefer `PENDING_EVIDENCE` before elevating assurance language | |

## Decision authority and approval state

| Field | Value |
|---|---|
| Technical recommendation | DEFER_PENDING_EVIDENCE (probe expansion) / conditional ACCEPT of gap |
| Decision owner role | Adversarial Engineering Strategist + Security Assurance Lead |
| Actual owner identified? | **No** |
| Approval received? | **No** |
| Approval evidence / date | **Unavailable** |
| Current decision status | **`PENDING_AUTHORITY`** (also evidence-incomplete for full matrix) |

---

## Dossier index

| ID | Sev | Tech recommendation | Decision status | CRI-01 dependency (summary) |
|---|---|---|---|---|
| F-TB-IR-01 | Medium | RESTRICT | PENDING_AUTHORITY | Restriction for integrity-trusted ingest |
| F-TB-IR-02 | Medium | RESTRICT / conditional ACCEPT | PENDING_AUTHORITY | Bound by token custody; no false peer-cred claims |
| F-TB-IR-03 | Medium | ACCEPT (visible TCB) | PENDING_AUTHORITY | Visible TCB; no immunity claims |
| F-TB-IR-04 | Medium | RESTRICT | PENDING_AUTHORITY | Blocks integrity-trusted CRI-01 without broker |
| F-TB-IR-05 | Medium | RESTRICT | PENDING_AUTHORITY | Blocks prod authenticated-review capability if test mode usable |
| F-TB-IR-06 | Low | ACCEPT (ops limitation) | PENDING_AUTHORITY | Honest software-key claims |
| F-TB-IR-07 | Low | ACCEPT / RESTRICT platform | PENDING_AUTHORITY | No material Linux CRI-01 block |
| F-TB-IR-08 | Low | DEFER_PENDING_EVIDENCE | PENDING_AUTHORITY | Visibility; not a blanket CRI-01 block |
