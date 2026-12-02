# CRI-00 Executive Decision Sheet — F-TB-IR-01…08

| Field | Value |
|---|---|
| Audience | Organizational decision authority (to be appointed) |
| Freeze tip | `4be4893` |
| Independent review | `ff9682c` — `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` (**preserved**) |
| Disposition | **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** |
| Engineering honesty | **`CRI_00_ENGINEERING_DISPOSITION_HONESTY_COMPLETE`** — [`engineering-disposition-honesty.md`](./engineering-disposition-honesty.md) |
| Authorized decisions recorded | **0** |
| Engineering recommendations | Not owner decisions |

**How to use:** Each row states what remains unresolved and what decision is required. Recommendations are engineering input only. Silence must not be treated as `ACCEPTED_RISK`.

Evidence links: [`canonical-evidence-index.md`](./canonical-evidence-index.md). Escalation body: [`rpqm-77-escalation-package.md`](./rpqm-77-escalation-package.md).

---

## F-TB-IR-01 — Medium

| | |
|---|---|
| Unresolved | Whether “broker required” ops must mandate SOCK∧REQUIRE (IR-INT-02) vs remediate gate vs accept misconfig risk |
| Why it matters | Operators may believe broker custody is forced when REQUIRE-alone still allows local mutable ingest |
| Engineering recommends | **RESTRICT** (IR-INT-02) |
| Decision required | A2 restriction approval (and A3 only if accepting misconfig — discouraged) |
| Role that must decide | Production service owner + product security (A2/A3) — **currently `OWNER_UNKNOWN`** |
| If no decision | Keep IR-INT-02 documented; no integrity-trusted “broker required” claims; disposition stays incomplete |
| Constrains CRI-01? | **Yes** for integrity-trusted ingest unless gate correctly configured / restricted |

## F-TB-IR-02 — Medium

| | |
|---|---|
| Unresolved | Token-IPC residual acceptance vs stronger IPC (e.g., peer-cred) investment |
| Why it matters | Token-readable peer can invoke broker API |
| Engineering recommends | **RESTRICT** token custody; conditional ACCEPT only with validated controls |
| Decision required | A2 custody controls; A3 residual posture |
| Role that must decide | Security architecture + product security + production — **`OWNER_UNKNOWN`** |
| If no decision | No peer-cred claims; custody residual remains open; disposition incomplete |
| Constrains CRI-01? | Bound by controls; false peer-cred claims forbidden |

## F-TB-IR-03 — Medium

| | |
|---|---|
| Unresolved | Formal acceptance of broker-as-TCB with visibility vs defer platform hardening |
| Why it matters | Broker compromise is fatal to evidence trust |
| Engineering recommends | **ACCEPT** as **visible TCB** with host controls (still needs owner) |
| Decision required | Explicit A3 `ACCEPTED_RISK` or defer — recommendation ≠ acceptance |
| Role that must decide | Product security + security architecture — **`OWNER_UNKNOWN`** |
| If no decision | Must keep TCB visible in all claims; no silent acceptance |
| Constrains CRI-01? | No blanket block if TCB visibility retained |

## F-TB-IR-04 — Medium

| | |
|---|---|
| Unresolved | Whether integrity-trusted workflows may use non-broker local artifacts |
| Why it matters | Same-UID mutable evidence can underpin false integrity conclusions |
| Engineering recommends | **RESTRICT** (IR-INT-01); broker custody for integrity-trusted paths |
| Decision required | A2/A5 reject integrity-trusted non-broker mode |
| Role that must decide | Evidence custody + product security + CRI program — **`OWNER_UNKNOWN`** |
| If no decision | IR-INT-01 remains documentation-only policy; **no** integrity-trusted CRI-01 |
| Constrains CRI-01? | **Yes — foundational** for integrity-trusted scope |

## F-TB-IR-05 — Medium

| | |
|---|---|
| Unresolved | Production ban on `CVR_IDENTITY_TEST_MODE` / test injection |
| Why it matters | Test mode can forge WEBAUTHN_VERIFIED assurance if enabled in prod-like configs (lab ARP-06) |
| Engineering recommends | **RESTRICT** (IR-INT-03) |
| Decision required | A2 production prohibition + env evidence (A3 if accepting — discouraged) |
| Role that must decide | IAM + production service owner — **`OWNER_UNKNOWN`** |
| If no decision | No production authenticated-review assurance claims |
| Constrains CRI-01? | **Yes** for production expert-review capabilities |

## F-TB-IR-06 — Low

| | |
|---|---|
| Unresolved | Software signing keys vs HSM program |
| Why it matters | Host compromise may forge attestations |
| Engineering recommends | **ACCEPT** with visibility **or** fund HSM |
| Decision required | A3 accept residual or A1 HSM authorization |
| Role that must decide | Product security — **`OWNER_UNKNOWN`** |
| If no decision | Keep software-key limitation visible; no HSM claims |
| Constrains CRI-01? | No material block if visible |

## F-TB-IR-07 — Low

| | |
|---|---|
| Unresolved | Platform matrix: Linux-only isolation claims |
| Why it matters | Windows TB-1 isolation unsupported |
| Engineering recommends | **RESTRICT** claims to Linux; ACCEPT gap |
| Decision required | A2/A3 platform decision |
| Role that must decide | Product owner + product security — **`OWNER_UNKNOWN`** |
| If no decision | Refuse Windows isolation claims |
| Constrains CRI-01? | No material Linux CRI-01 block |

## F-TB-IR-08 — Low

| | |
|---|---|
| Unresolved | Assurance completeness vs known X-matrix gaps |
| Why it matters | Overstated “full matrix closed” language would be false |
| Engineering recommends | **DEFER_PENDING_EVIDENCE** for completeness claims |
| Decision required | A3 accept gap with visibility **or** fund A1/A4 probe expansion |
| Role that must decide | Product security / assurance — **`OWNER_UNKNOWN`** |
| If no decision | Keep gaps visible; no completeness claims |
| Constrains CRI-01? | No blanket block if gaps visible |

---

## Interim restriction truth table (executive)

| Restriction | Evidence status | Permitted assurance claim |
|---|---|---|
| IR-INT-01 | Lab partial technical (INTEGRITY_VERIFIED elevation gated) | Lab gate demonstrated; production unverified |
| IR-INT-02 | Lab partial technical (REQUIRE fail-closed) | Lab gate demonstrated; production unverified |
| IR-INT-03 | Lab partial technical (NODE_ENV=production refuse) | Lab gate demonstrated; production unverified |

## Default if organization does not respond

1. All eight remain `PENDING_AUTHORITY` / `OWNER_UNKNOWN`.
2. Interim restrictions stay as documented (do not remove).
3. No `ACCEPTED_RISK`.
4. No CRI-01…05 or Phase 3 authorization.
5. CRI-00 disposition remains **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`**.
