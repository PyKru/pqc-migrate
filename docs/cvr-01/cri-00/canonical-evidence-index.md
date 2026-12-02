# CRI-00 Canonical Evidence Index (Frozen)

| Field | Value |
|---|---|
| Assignment | `CRI-00-ORG-DECISION-READINESS-01` |
| Freeze tip (enforcement/escalation) | **`4be4893`** |
| Branch | `main` |
| Independent review event | **`ff9682c`** — `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` |
| Disposition | **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** |
| Readiness status | See [`organizational-decision-readiness.md`](./organizational-decision-readiness.md) |
| Historical verdicts | **Preserved** — this index links; it does not rewrite |

**Rule:** Every claim below cites a source artifact or is marked **UNAVAILABLE**.

## Global provenance map

| Artifact | Path / commit | Role |
|---|---|---|
| Independent findings | `docs/cvr-01/phase-2-trust-boundary-independent-review/findings-and-limitations.md` @ `ff9682c` | Original F-TB-IR-01…08 |
| Independent verdict | `…/independent-verdict.md` @ `ff9682c` | Phase 2 assurance event |
| Probe results (IR) | `…/probes/probe-results.md` + `.json` @ `ff9682c` | Adversarial IR evidence |
| Decision dossiers | [`decision-dossiers.md`](./decision-dossiers.md) @ `68597c2`+ | Technical assessment packs |
| Disposition register | [`residual-risk-disposition.md`](./residual-risk-disposition.md) | Outcome B tracking |
| Authority matrix | [`decision-authority-matrix.md`](./decision-authority-matrix.md) @ `a204ef5`/`7c6b589` | A1–A5 requirements |
| Approval readiness | [`approval-readiness.md`](./approval-readiness.md) | Approval-ready records + IR-INT YAML |
| Decision execution | [`decision-execution-register.md`](./decision-execution-register.md) @ `52623ba`+ | Owner states / escalation |
| Restriction assurance | [`interim-restriction-assurance.md`](./interim-restriction-assurance.md) | Policy vs technical honesty |
| Restriction enforcement | [`interim-restriction-enforcement-assessment.md`](./interim-restriction-enforcement-assessment.md) @ `4be4893` | Classifications |
| Adversarial restriction probes | [`adversarial-restriction-probes.md`](./adversarial-restriction-probes.md) + [`probes/adversarial-restriction-probe-results.json`](./probes/adversarial-restriction-probe-results.json) | ARP-01…10 lab |
| RPQM-77 package | [`rpqm-77-escalation-package.md`](./rpqm-77-escalation-package.md) | Formal escalation body |
| Executive sheet | [`executive-decision-sheet.md`](./executive-decision-sheet.md) | Concise org decision view |
| Roadmap (gate only) | `docs/roadmap/cryptographic-resilience-intelligence-roadmap.md` | CRI-01 gate language — not auth |
| Production inventory | — | **UNAVAILABLE** |
| Human ack / A1–A5 appointments | — | **UNAVAILABLE** |
| `ACCEPTED_RISK` artifacts | — | **None** (count = 0) |

---

## Per-finding evidence rows

### F-TB-IR-01

| Element | Content | Source |
|---|---|---|
| Original finding (**historical @ `ff9682c`**) | REQUIRE alone ≠ broker gate; need SOCK∧REQUIRE | IR findings @ `ff9682c` |
| Original severity | Medium | same |
| Technical assessment (**current tip**) | `CVR_BROKER_REQUIRE=1` fails closed on sync ingest; SOCK+token still required for broker API (historical BYPASS-02 allow preserved @ `ff9682c`) | Honesty remediations; ARP-02/03; ingest.ts |
| Engineering recommendation | **RESTRICT** (IR-INT-02) + engineering **REMEDIATE** (REQUIRE fail-closed) — not an owner decision | Dossiers / approval-readiness / honesty pack |
| Authority mapping | A1–A5; actual owners `OWNER_UNKNOWN` | Authority matrix |
| Decision execution record | `PENDING_AUTHORITY`; escalation via RPQM-77 | Execution register |
| Interim restriction | IR-INT-02 — `PARTIALLY_TECHNICALLY_ENFORCED` (lab) | Enforcement assessment |
| Adversarial probe evidence | ARP-02, ARP-03, ARP-04, ARP-09 | Probe JSON |
| Production verification | **UNAVAILABLE** | ARP-10; env null |
| Outstanding org decision | Approve IR-INT-02 posture / acknowledge lab REMEDIATE; production verification | RPQM-77 package |
| CRI-01 dependency | Integrity-trusted ingest needs REQUIRE/broker gate + owner A5 | Execution register / readiness |

### F-TB-IR-02

| Element | Content | Source |
|---|---|---|
| Original finding | No SO_PEERCRED; HMAC token IPC | IR findings @ `ff9682c` |
| Original severity | Medium | same |
| Technical assessment | Token-readable peer can call API; FS ownership limits object mutate | Dossier; broker-tcb-review |
| Engineering recommendation | **RESTRICT** custody; conditional ACCEPT w/ controls | Approval-readiness |
| Authority mapping | A1–A5 `OWNER_UNKNOWN` | Authority matrix |
| Decision execution record | `PENDING_AUTHORITY` | Execution register |
| Interim restriction | No extra IR-INT; custody hygiene | Assurance docs |
| Adversarial probe evidence | Prior IR pack; not re-run destructively in ARP set | `ff9682c` probes |
| Production verification | **UNAVAILABLE** | ARP-10 |
| Outstanding org decision | Custody controls; peer-cred funding | RPQM-77 package |
| CRI-01 dependency | Bound by controls; ban false peer-cred claims | Execution register |

### F-TB-IR-03

| Element | Content | Source |
|---|---|---|
| Original finding | Broker UID/process is TCB | IR findings @ `ff9682c` |
| Original severity | Medium | same |
| Technical assessment | Broker compromise fatal; must stay visible | Dossier; broker-tcb-review |
| Engineering recommendation | **ACCEPT** as visible TCB (owner must still approve) | Approval-readiness |
| Authority mapping | A1–A5 `OWNER_UNKNOWN` | Authority matrix |
| Decision execution record | `PENDING_AUTHORITY` | Execution register |
| Interim restriction | Claim visibility (not a new IR-INT id) | Disposition |
| Adversarial probe evidence | Prior OS/TCB probes @ `ff9682c` | IR pack |
| Production verification | **UNAVAILABLE** | ARP-10 |
| Outstanding org decision | Formal TCB visibility acceptance or defer | RPQM-77 package |
| CRI-01 dependency | No blanket block if TCB remains visible | Execution register |

### F-TB-IR-04

| Element | Content | Source |
|---|---|---|
| Original finding (**historical @ `ff9682c`**) | Default sync ingest → app-mutable local artifacts | IR findings @ `ff9682c` |
| Original severity | Medium | same |
| Technical assessment (**current tip**) | Non-broker sync path remains; `INTEGRITY_VERIFIED` elevation gated without broker / lab override (PARTIAL lab) | Honesty pack; lifecycle.ts; ARP-01 |
| Engineering recommendation | **RESTRICT** (IR-INT-01) + elevation **GATE** — not an owner decision | Approval-readiness / honesty pack |
| Authority mapping | A1–A5 `OWNER_UNKNOWN` | Authority matrix |
| Decision execution record | `PENDING_AUTHORITY` | Execution register |
| Interim restriction | IR-INT-01 — `PARTIALLY_TECHNICALLY_ENFORCED` (lab; not prod-verified) | Enforcement assessment |
| Adversarial probe evidence | ARP-01 | Probe JSON |
| Production verification | **UNAVAILABLE** | ARP-10 |
| Outstanding org decision | Approve IR-INT-01; reject integrity-trusted non-broker | RPQM-77 package |
| CRI-01 dependency | **Blocks** integrity-trusted CRI-01 without broker/A5 | Execution register |

### F-TB-IR-05

| Element | Content | Source |
|---|---|---|
| Original finding (**historical @ `ff9682c`**) | WebAuthn CI/test-mode injection path | IR findings @ `ff9682c` |
| Original severity | Medium | same |
| Technical assessment (**current tip**) | Helpers gated on TEST_MODE **and** refuse under `NODE_ENV=production` (historical ARP-06 allow preserved as pre-remediation) | Honesty pack; webauthn.ts; ARP-05/06 |
| Engineering recommendation | **RESTRICT** (IR-INT-03) + engineering **REMEDIATE** (prod NODE_ENV refuse) | Approval-readiness / honesty pack |
| Authority mapping | A1–A5 `OWNER_UNKNOWN` | Authority matrix |
| Decision execution record | `PENDING_AUTHORITY` | Execution register |
| Interim restriction | IR-INT-03 — `PARTIALLY_TECHNICALLY_ENFORCED` (lab) | Enforcement assessment |
| Adversarial probe evidence | ARP-05, ARP-06, ARP-07, ARP-08 | Probe JSON |
| Production verification | **UNAVAILABLE** | ARP-10 |
| Outstanding org decision | Approve prod test-mode prohibition + env evidence | RPQM-77 package |
| CRI-01 dependency | Blocks production authenticated-review claims if unrestricted | Execution register |

### F-TB-IR-06

| Element | Content | Source |
|---|---|---|
| Original finding | Software Ed25519 keys; no HSM | IR findings @ `ff9682c` |
| Original severity | Low | same |
| Technical assessment | Host compromise may forge attestations | Dossier |
| Engineering recommendation | **ACCEPT** ops limitation with visibility or fund HSM | Approval-readiness |
| Authority mapping | A1–A5 `OWNER_UNKNOWN` | Authority matrix |
| Decision execution record | `PENDING_AUTHORITY` | Execution register |
| Interim restriction | Honest labeling | Disposition |
| Adversarial probe evidence | Prior LIM/ATT probes @ `ff9682c` | IR pack |
| Production verification | **UNAVAILABLE** | ARP-10 |
| Outstanding org decision | Accept with visibility or HSM program | RPQM-77 package |
| CRI-01 dependency | No material block if residual visible | Execution register |

### F-TB-IR-07

| Element | Content | Source |
|---|---|---|
| Original finding | Windows OS isolation / named pipes not implemented | IR findings @ `ff9682c` |
| Original severity | Low | same |
| Technical assessment | Linux-only isolation support | Dossier; platform-limitations |
| Engineering recommendation | **RESTRICT** claims to Linux; ACCEPT gap | Approval-readiness |
| Authority mapping | A1–A5 `OWNER_UNKNOWN` | Authority matrix |
| Decision execution record | `PENDING_AUTHORITY` | Execution register |
| Interim restriction | Platform claim restriction (docs) | Disposition |
| Adversarial probe evidence | Prior platform docs/probes @ `ff9682c` | IR pack |
| Production verification | **UNAVAILABLE** | ARP-10 |
| Outstanding org decision | Approve Linux-only production claims | RPQM-77 package |
| CRI-01 dependency | No material Linux CRI-01 block | Execution register |

### F-TB-IR-08

| Element | Content | Source |
|---|---|---|
| Original finding | Partial X3/X8/X11/X12 coverage | IR findings @ `ff9682c` |
| Original severity | Low | same |
| Technical assessment | 43/43 suite with known matrix gaps | Dossier; IR limitations |
| Engineering recommendation | **DEFER_PENDING_EVIDENCE** for completeness claims | Approval-readiness |
| Authority mapping | A1–A5 `OWNER_UNKNOWN` | Authority matrix |
| Decision execution record | `PENDING_AUTHORITY` | Execution register |
| Interim restriction | No “full matrix closed” claims | Disposition |
| Adversarial probe evidence | Probe pack @ `ff9682c` | IR probes |
| Production verification | **UNAVAILABLE** | ARP-10 |
| Outstanding org decision | Accept gap with visibility or fund expansion | RPQM-77 package |
| CRI-01 dependency | No blanket block if gaps visible | Execution register |

---

## Interim restriction truth table (frozen)

| Restriction | Evidence status | Permitted assurance claim |
|---|---|---|
| IR-INT-01 | Lab partial technical (`PARTIALLY_TECHNICALLY_ENFORCED` — INTEGRITY_VERIFIED elevation gated) | Lab gate demonstrated; production unverified. Historical @ `ff9682c`: documentation-only |
| IR-INT-02 | Lab partial technical (`PARTIALLY_TECHNICALLY_ENFORCED` — REQUIRE fail-closed) | Lab gate demonstrated; production unverified |
| IR-INT-03 | Lab partial technical (`PARTIALLY_TECHNICALLY_ENFORCED` — NODE_ENV=production refuse) | Lab gate demonstrated; production unverified |

Do **not** upgrade to production-verified without new evidence. Lab ≠ production.
