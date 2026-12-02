# RPQM-77 Formal Escalation Package — CRI-00 Residual Disposition

| Field | Value |
|---|---|
| Assignment | `CRI-00-ENFORCEMENT-ESCALATION-01` |
| Tracker task | **RPQM-77** — “CRI-00 residual disposition” |
| Parent | RPQM-65 / RPQM-1 |
| Independent review | `ff9682c` — `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` |
| Authority mapping | `CRI_00_AUTHORITY_MAPPING_COMPLETE` @ `a204ef5` / `7c6b589` |
| Decision execution | `52623ba` |
| Enforcement assessment | this commit / [`interim-restriction-enforcement-assessment.md`](./interim-restriction-enforcement-assessment.md) |
| Disposition status | **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** |
| Org disposition scaffolding | **`CRI_00_ORG_DISPOSITION_SCAFFOLDING_COMPLETE`** — [`org-disposition-scaffolding.md`](./org-disposition-scaffolding.md) |
| Risk acceptances | **0** |
| CRI-01 / Phase 3 | **Not authorized** |

## Escalation submission state (accurate)

Normative ack states (CRI-00-ORG-DECISION-READINESS-01): see [`organizational-decision-readiness.md`](./organizational-decision-readiness.md).

| Event | State | Evidence |
|---|---|---|
| Lifecycle (highest evidenced) | **`PACKAGE_AUTHORED`** | This file @ `4be4893`+ |
| Submission | **`SUBMISSION_UNVERIFIED`** | In-repo + tracker For Review notes; no durable human delivery receipt |
| `SUBMITTED` / `DELIVERED` | **Not evidenced** | Evidence criteria: [`external-handoff-record.md`](./external-handoff-record.md) |
| Decision intake | Ready; **0** decisions | [`decision-intake-register.md`](./decision-intake-register.md) |
| Tracker task open For Review | Yes | RPQM-77 `for-review`; owner Krutik Shah (appointment route only) |
| Recipient (A1–A5 decision authority) | **Unverified** | — |
| `HUMAN_ACKNOWLEDGED` | **No** | No acknowledgment artifact |
| `OWNER_ASSIGNED` (A1–A5) | **No** | All `OWNER_UNKNOWN` |
| `DECISION_RECEIVED` | **No** | All `PENDING_AUTHORITY` |

**Rule:** A planned escalation route and a For Review tracker status are **not** proof that a human has received and acted on this package. Engineering must not treat silence as approval.

**Requested action channel available to agents:** Coordinator / project owner via RPQM-77. This package is the durable request body.

**Deadline:** **None specified** — no organizational SLA/policy for CRI risk decisions found under `docs/`. Do not invent one.

**Non-response procedure (documented, not executed as authority):**

1. Keep all findings `PENDING_AUTHORITY` / `OWNER_UNKNOWN`.
2. Keep interim restrictions in force as documented (do not remove).
3. Do **not** convert non-response into `ACCEPTED_RISK`.
4. If RPQM-77 cannot appoint A1–A5, escalate appointment request to **RPQM-65** (still not automatic risk acceptance).
5. CRI-01…05 and Phase 3 remain unauthorized.

---

## Why organizational authority is required

Engineering recommendations and lab probes cannot:

- Appoint risk owners (A3) or production restriction approvers (A2).
- Accept residual risk (`ACCEPTED_RISK`).
- Authorize CRI-01 capabilities (A5).
- Attest production enforcement without production evidence.

Independent review @ `ff9682c` recorded residuals; it did **not** complete CRI-00 Outcome B.

---

## Interim restrictions — verification limitations (attach to every decision)

| ID | Finding | Classification | Limitation |
|---|---|---|---|
| IR-INT-01 | F-TB-IR-04 | `PARTIALLY_TECHNICALLY_ENFORCED` | `INTEGRITY_VERIFIED` elevation gated (lab); broker-shaped structured markers required (soft spoof + non-broker-shaped ids refused — N-CRCR7-02); in-process well-formed marker mutation still possible without live broker verify (not A1 complete); not production-verified. Historical @ `ff9682c`: documentation-only |
| IR-INT-02 | F-TB-IR-01 | `PARTIALLY_TECHNICALLY_ENFORCED` | `CVR_BROKER_REQUIRE=1` fails closed on sync ingest (lab); SOCK+token for broker API; module-private staging only (L-CRCR3-03; public options no longer expose bypass); not production-verified. Historical @ `ff9682c`: SOCK∧REQUIRE / REQUIRE-alone allow |
| IR-INT-03 | F-TB-IR-05 | `PARTIALLY_TECHNICALLY_ENFORCED` | Helpers refuse under `NODE_ENV=production` (lab); prod inventory unverified. Historical ARP-06 allow preserved as pre-remediation |

Probes: [`adversarial-restriction-probes.md`](./adversarial-restriction-probes.md).

---

## Eight findings — escalation rows

### F-TB-IR-01 — Medium

| Field | Content |
|---|---|
| Required owner roles | A2 production + product security; A3 if accepting misconfig; A1 for remediate; A4 verify; A5 for dependent CRI |
| Why org authority | Ops posture and risk acceptance cannot be invented by engineering agents |
| Engineering recommendation | **RESTRICT** (IR-INT-02) |
| Business / security impact | False confidence that broker is forced; local mutable evidence |
| Requested owner-identification action | Name A2/A3 humans/committees with mandate evidence |
| Decision requested | Approve IR-INT-02; RESTRICT vs REMEDIATE vs (discouraged) ACCEPT |

### F-TB-IR-02 — Medium

| Field | Content |
|---|---|
| Required owner roles | Security architecture + product security (A3); production (A2 token custody) |
| Why org authority | IPC trust model / peer-cred investment is an org architecture decision |
| Engineering recommendation | **RESTRICT** custody; conditional ACCEPT only with validated controls |
| Business / security impact | Token-readable peer can call broker API |
| Requested owner-identification action | Name architecture + production owners |
| Decision requested | Custody controls approval; peer-cred funding yes/no |

### F-TB-IR-03 — Medium

| Field | Content |
|---|---|
| Required owner roles | Product security + security architecture (A3) |
| Why org authority | Accepting visible TCB residual is formal risk acceptance |
| Engineering recommendation | **ACCEPT** as visible TCB **only** with host controls (owner must approve) |
| Business / security impact | Broker compromise fatal to evidence trust |
| Requested owner-identification action | Name A3 with risk-acceptance mandate |
| Decision requested | Formal TCB visibility acceptance or defer platform program |

### F-TB-IR-04 — Medium

| Field | Content |
|---|---|
| Required owner roles | A2/A5 production + product security + CRI program; high A3 bar |
| Why org authority | Integrity-trusted evidence scope defines product trust claims |
| Engineering recommendation | **RESTRICT** (IR-INT-01); broker custody for integrity-trusted paths |
| Business / security impact | Same-UID mutable evidence underpins false conclusions |
| Requested owner-identification action | Name evidence-custody + CRI program owners |
| Decision requested | Approve IR-INT-01; reject integrity-trusted non-broker mode |

### F-TB-IR-05 — Medium

| Field | Content |
|---|---|
| Required owner roles | IAM + production (A2); product security (A3 if accepting test-mode — discouraged) |
| Why org authority | Production authn policy and residual acceptance are org IAM decisions |
| Engineering recommendation | **RESTRICT** (IR-INT-03) |
| Business / security impact | Forged authenticated reviews if test mode reachable in prod |
| Requested owner-identification action | Name IAM + production owners |
| Decision requested | Approve production test-mode prohibition; require env evidence |

### F-TB-IR-06 — Low

| Field | Content |
|---|---|
| Required owner roles | Product security (A3); architecture if HSM program (A1) |
| Why org authority | Key-custody residual acceptance / HSM funding |
| Engineering recommendation | **ACCEPT** software-key limitation with visibility **or** fund HSM |
| Business / security impact | Host compromise may forge attestations |
| Requested owner-identification action | Name product-security owner |
| Decision requested | Accept with visibility or REMEDIATE via HSM |

### F-TB-IR-07 — Low

| Field | Content |
|---|---|
| Required owner roles | Product owner + product security (A2/A3) |
| Why org authority | Platform support matrix is a product decision |
| Engineering recommendation | **RESTRICT** claims to Linux; ACCEPT Windows gap |
| Business / security impact | Windows unsupported for TB-1 isolation |
| Requested owner-identification action | Name product owner |
| Decision requested | Approve Linux-only isolation production claims |

### F-TB-IR-08 — Low

| Field | Content |
|---|---|
| Required owner roles | Product security (A3); assurance/engineering for probe expansion (A1/A4) |
| Why org authority | Assurance-completeness language and funding for coverage |
| Engineering recommendation | **DEFER_PENDING_EVIDENCE** for completeness claims |
| Business / security impact | Residual uncertainty in untested choreography |
| Requested owner-identification action | Name product-security / assurance owners |
| Decision requested | Accept gap with visibility **or** authorize probe expansion |

---

## Minimum decision evidence (reminder)

Per [`decision-execution-register.md`](./decision-execution-register.md): authenticated identity, verified authority (A1–A5), finding ID + `ff9682c`, explicit decision, scope, rationale/threats, compensating controls, residual exposure, reassessment triggers, timestamp/durable record, A4 verification requirements.

Informal messages and engineering recommendations are **not** authoritative decisions.

---

## Immediate ask to RPQM-77 owner (appointment route)

1. Confirm receipt of this package (durable acknowledgment).
2. Appoint or refuse appointment of named A1–A5 humans/committees **with mandate evidence** (or document that the org has no such roles — still leaves owners unknown for disposition).
3. Do **not** treat this ask as risk acceptance.
4. Return decisions using the minimum evidence schema—or explicitly defer with dated rationale.

**Tracker owner Krutik Shah is the recorded appointment-route contact, not a verified A3 risk acceptor**, unless/until a mandate record exists.
