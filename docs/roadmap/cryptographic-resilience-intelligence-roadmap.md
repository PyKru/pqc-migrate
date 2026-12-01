# Cryptographic Resilience Intelligence Roadmap

| Field | Value |
|---|---|
| Document | `docs/roadmap/cryptographic-resilience-intelligence-roadmap.md` |
| Assignment | `CRI-ROADMAP-UPDATE-02` |
| Document type | Documentation-only planning reference |
| Implementation authorization | **NONE** |
| Phase 3 authorization | **EXPLICITLY NOT GRANTED** |
| Roadmap status | `CRI_ROADMAP_UPDATED_WITH_PHASE_2_INDEPENDENT_VERDICT_AND_RESIDUAL_DISPOSITION_GATE` |
| CRI-00 residual disposition complete? | **No** — **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** |
| Authoritative CRI-00 artifacts | [`decision-dossiers.md`](../cvr-01/cri-00/decision-dossiers.md) · [`residual-risk-disposition.md`](../cvr-01/cri-00/residual-risk-disposition.md) · [`decision-authority-matrix.md`](../cvr-01/cri-00/decision-authority-matrix.md) · [`approval-readiness.md`](../cvr-01/cri-00/approval-readiness.md) · [`decision-execution-register.md`](../cvr-01/cri-00/decision-execution-register.md) · [`interim-restriction-assurance.md`](../cvr-01/cri-00/interim-restriction-assurance.md) · [`interim-restriction-enforcement-assessment.md`](../cvr-01/cri-00/interim-restriction-enforcement-assessment.md) · [`adversarial-restriction-probes.md`](../cvr-01/cri-00/adversarial-restriction-probes.md) · [`rpqm-77-escalation-package.md`](../cvr-01/cri-00/rpqm-77-escalation-package.md) |
| CRI-00 authority mapping | **`CRI_00_AUTHORITY_MAPPING_COMPLETE`** (owners still `OWNER_UNKNOWN`; disposition incomplete) |
| CRI-00 decision execution | Paths + escalation documented; **no** owner decisions received |
| CRI-00 IR-INT enforcement | IR-INT-01 docs-only; 02/03 lab partial; **not** production-verified |
| CRI-00 org decision readiness | **`CRI_00_ORGANIZATIONAL_DECISION_READINESS_COMPLETE`** @ freeze `d6a9e96` — disposition still incomplete |
| CRI-00 external handoff | `PACKAGE_AUTHORED` / `SUBMISSION_UNVERIFIED`; intake ready; **0** human acks / decisions — [`external-handoff-record.md`](../cvr-01/cri-00/external-handoff-record.md) · [`decision-intake-register.md`](../cvr-01/cri-00/decision-intake-register.md) |
| CRI-00 monitoring | Tracking **`CRI_00_AWAITING_EXTERNAL_ORGANIZATIONAL_DECISION`** — [`external-decision-monitoring.md`](../cvr-01/cri-00/external-decision-monitoring.md) (disposition still incomplete) |
| Org readiness artifacts | [`organizational-decision-readiness.md`](../cvr-01/cri-00/organizational-decision-readiness.md) · [`canonical-evidence-index.md`](../cvr-01/cri-00/canonical-evidence-index.md) · [`executive-decision-sheet.md`](../cvr-01/cri-00/executive-decision-sheet.md) |

**Path decision:** No prior Cryptographic Resilience Intelligence roadmap existed in-repo. This file is created under `docs/roadmap/` as specified by CRI-ROADMAP-UPDATE-02. Related but distinct roadmaps (`docs/design/roadmap.md`, discovery/migration roadmaps) are not replaced.

---

## 1. Executive summary

CVR-01 Phase 2 Trust Boundary Elimination and Authenticated Review has reached an independently recorded assurance result:

**`PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS`** at review commit **`ff9682c`** (43/43 adversarial probes).

That verdict is a **historical assurance event**. It does not:

- Eliminate residuals F-TB-IR-01…08.
- Complete CRI-00 residual disposition governance.
- Authorize CRI-01…CRI-05 implementation.
- Authorize CVR-01 Phase 3.

This roadmap:

1. Records what Phase 2 independently established.
2. Creates a formal residual-risk disposition **register and gate** (CRI-00).
3. Proposes CRI-01…CRI-05 as **capability proposals only**.
4. Defines a **dependency-based** authorization gate before CRI-01 may be separately authorized.

**Goal:** every future engineering decision must be traceable to an explicit, technically defensible trust decision—not to an unqualified PASS.

---

## 2. Verified repository baseline

Reconciled against the live repository (reverified for CRI-ROADMAP-UPDATE-02):

| Item | Verified state |
|---|---|
| Branch | `main` |
| HEAD (roadmap tip) | `308c315` — docs-only CRI roadmap update |
| Feature / TBEAR implementation | `6d236ce` (ancestor of HEAD) |
| Docs freeze tip (pre-review) | `f1ce540` (ancestor of HEAD) |
| Independent review commit | `ff9682c` (ancestor of HEAD; **not** current HEAD after this roadmap commit) |
| Package version | `0.1.0` |
| Independent verdict | `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` |
| Adversarial probes | 43/43 (`scripts/cvr-phase2-tbear-independent-review-probes.ts`) |
| Review pack | `docs/cvr-01/phase-2-trust-boundary-independent-review/` |
| Internal summary | Store path `internal/cvr-01-phase-2-trust-boundary-independent-review.md` (Project Agent Store) |
| Residual findings | F-TB-IR-01…08 (authoritative descriptions in review pack) |
| Phase 3 | Unauthorized |

**Discrepancies vs user-reported baseline:** Review commit `ff9682c` remains the independent-review assurance event and is present in history, but **current HEAD is `308c315`** (this roadmap documentation commit). Feature commit `6d236ce` is present and ancestral. Do not treat `ff9682c` as HEAD after the roadmap landed.

**COI note (preserved):** The independent review at `ff9682c` discloses same-lineage conflict of interest and is **not** third-party assurance or enterprise certification.

---

## 3. Phase 2 trust-boundary milestone

### Implementation

| Field | Value |
|---|---|
| Mission | `CVR-01-P2-TBEAR-01` |
| Feature commit | `6d236ce` |
| Implementer status | `PHASE_2_TRUST_BOUNDARY_IMPLEMENTATION_COMPLETE_WITH_LIMITATIONS_READY_FOR_REVIEW` |
| Pack | `docs/cvr-01/phase-2-trust-boundary-elimination/` |

Delivered capabilities (implementation, then independently probed):

- Evidence storage broker (`cvr/evidence-broker/`) with content-addressed immutable objects.
- Linux OS identities (`cvr-evidence`, `cvr-worker`) and write-denial boundaries.
- Provider-neutral OIDC (`jose`), WebAuthn (`@simplewebauthn/server`), reviewer authorization.
- Ed25519 signed review attestations bound to canonical review subjects.
- Legacy `CLAIMED_UNAUTHENTICATED` path preserved (not auto-upgraded).

### Independent review

| Field | Value |
|---|---|
| Verdict | **`PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS`** |
| Commit | **`ff9682c`** |
| Probes | **43/43** |
| Pack | `docs/cvr-01/phase-2-trust-boundary-independent-review/` |

Verified security properties (summary; see review pack for probe IDs):

- Unauthenticated / forged broker IPC rejected.
- Verified snapshots stable after staging mutation.
- App and worker UIDs cannot write protected objects (Linux).
- OIDC issuer/JWKS/email-identity controls; OIDC ≠ WebAuthn labeling.
- Authorization SoD and anti-escalation.
- Authenticated attestation forge/replay/stale/retraction/key-revocation behavior.
- Historical Phase 2 unit regression green.

Do **not** upgrade this to an unrestricted PASS. Do **not** downgrade merely because residuals remain—residuals were part of the verified-with-limitations result.

---

## 4. Independent review result at `ff9682c`

Exact historical verdict string (preserved):

```text
PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS
```

Source: `docs/cvr-01/phase-2-trust-boundary-independent-review/independent-verdict.md`

Explicitly not claimed by that review:

- Third-party assurance / enterprise certification
- FIPS validation
- Protection against broker / root / kernel compromise
- Complete TOCTOU elimination outside the documented OS boundary
- Phase 3 authorization

---

## 5. CRI-00 — CVR-01 Phase 2 Trust Boundary Assurance and Residual Disposition

### 5.1 Implementation baseline

- Commit: `6d236ce`
- Status: implementation complete with limitations, ready for (and subsequently subjected to) independent review

### 5.2 Independent review baseline

- Commit: `ff9682c`
- Verdict: `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS`
- Outcome A (assurance review recorded): **Satisfied**

### 5.3 Verified security properties

See §3 and review documents:

- `broker-tcb-review.md`
- `oidc-attestation-chain-review.md`
- `probes/probe-results.md`

### 5.4 Explicit residual findings (authoritative source)

Authoritative descriptions and severities are taken **verbatim in substance** from:

`docs/cvr-01/phase-2-trust-boundary-independent-review/findings-and-limitations.md`

| ID | Severity (IR) | IR pack status label | Faithful summary |
|---|---|---|---|
| F-TB-IR-01 | Medium | Accepted limitation | `CVR_BROKER_REQUIRE=1` alone does not block sync local ingest; enforcement is `CVR_EVIDENCE_BROKER_SOCK && CVR_BROKER_REQUIRE=1`. Docs that imply REQUIRE alone can overstate the gate. Operators must set both. |
| F-TB-IR-02 | Medium | Accepted residual | No SO_PEERCRED; IPC trusts HMAC deployment token. Token-readable same-UID peer can call broker API; object mutation still denied by FS ownership when store is `0700` `cvr-evidence`. |
| F-TB-IR-03 | Medium | Accepted residual (TCB) | Compromised broker UID/process can mutate evidence. Not a defect vs claims — must remain visible. |
| F-TB-IR-04 | Medium | Accepted residual | Default sync ingest without broker leaves app-mutable case-local artifacts (same-UID residual for non-broker deployments). |
| F-TB-IR-05 | Medium | Accepted residual | WebAuthn CI/test-mode injection path; production must use SimpleWebAuthn verify with real authenticator responses. |
| F-TB-IR-06 | Low | Accepted | Software Ed25519 keys only; no HSM/hardware claim. |
| F-TB-IR-07 | Low | Accepted | Windows OS isolation / named pipes not implemented. |
| F-TB-IR-08 | Low | Accepted | Partial coverage of X3/X8/X11/X12 choreography relative to the full assignment matrix. |

**Important distinction:** IR pack labels of “Accepted residual/limitation” mean the **review accepted them as residual limitations of the verified claims**—not that CRI-00 formal risk acceptance by an authorized product owner is complete. CRI-00 Outcome B remains open until each finding is dispositioned under §5.5–§5.9.

### 5.5 Residual-risk disposition register

#### Register completeness

All eight findings F-TB-IR-01…08 are present below. **None are silently closed.**

**CRI-00 disposition status for every finding:** see authoritative register — currently **`PENDING_AUTHORITY`** for all eight ([`residual-risk-disposition.md`](../cvr-01/cri-00/residual-risk-disposition.md)).  
Dossiers: [`decision-dossiers.md`](../cvr-01/cri-00/decision-dossiers.md). Engineering recommendations are **not** owner approvals.

---

##### F-TB-IR-01

| Field | Content |
|---|---|
| Finding ID | F-TB-IR-01 |
| Original finding | `CVR_BROKER_REQUIRE=1` alone does not block sync local ingest; enforcement is `CVR_EVIDENCE_BROKER_SOCK && CVR_BROKER_REQUIRE=1`. Docs that imply REQUIRE alone can overstate the gate. Operators must set both. |
| Severity | Medium |
| Affected component | Research ingest (`cvr/research/ingest.ts`); broker deployment config |
| Security boundary | Evidence custody / optional broker enforcement |
| Exploitability | Misconfiguration: operator sets REQUIRE without SOCK → local mutable artifacts remain |
| Impact | Evidence integrity assumptions may be weaker than operators believe |
| Status (CRI-00) | `PENDING_AUTHORITY` — see `docs/cvr-01/cri-00/` |
| Classification (proposed) | **Conditional risk** |
| Compensating controls | Require `SOCK && REQUIRE` in ops runbooks; prefer `ingestResearchArtifactWithBrokerCustody`; document gate clearly |
| Residual exposure | Non-broker ingest path remains if misconfigured |
| Future dependency | CRI-01+ evidence lineage; any capability requiring broker custody |
| Closure criteria | Docs/config aligned; enforced gate matches documented policy; independent re-probe |
| Reverification | Independent config/enforcement probe |
| Decision owner | Security Assurance Lead + CVR product owner |

---

##### F-TB-IR-02

| Field | Content |
|---|---|
| Finding ID | F-TB-IR-02 |
| Original finding | No SO_PEERCRED; IPC trusts HMAC deployment token. Token-readable same-UID peer can call broker API; object mutation still denied by FS ownership when store is `0700` `cvr-evidence`. |
| Severity | Medium |
| Affected component | Evidence broker IPC (`cvr/evidence-broker/`) |
| Security boundary | App ↔ broker authentication |
| Exploitability | Process that can read broker token can invoke broker ops |
| Impact | Broker API abuse; object mutation still OS-denied without broker UID |
| Status (CRI-00) | `PENDING_AUTHORITY` — see `docs/cvr-01/cri-00/` |
| Classification (proposed) | **Conditional risk** |
| Compensating controls | Token secrecy (mode/secret store); `0700` store ownership; future native peer-cred helper |
| Residual exposure | Token theft ⇒ broker API access |
| Future dependency | All broker-custodied evidence paths |
| Closure criteria | Peer-cred or equivalent OS caller auth **or** formal acceptance with token custody controls |
| Reverification | IPC auth adversarial suite + token custody review |
| Decision owner | Security Assurance Lead |

---

##### F-TB-IR-03

| Field | Content |
|---|---|
| Finding ID | F-TB-IR-03 |
| Original finding | Compromised broker UID/process can mutate evidence. Not a defect vs claims — must remain visible. |
| Severity | Medium |
| Affected component | Evidence broker TCB (`cvr-evidence`) |
| Security boundary | Evidence authenticity/integrity under broker compromise |
| Exploitability | Requires broker process or UID compromise |
| Impact | Full evidence mutation authority |
| Status (CRI-00) | `PENDING_AUTHORITY` — see `docs/cvr-01/cri-00/` |
| Classification (proposed) | **Conditional risk** (inherent TCB class) — may be **foundational blocker** for claims that deny broker-compromise impact |
| Compensating controls | Least privilege; host hardening; audit JSONL; no false “broker self-protection” claims |
| Residual exposure | Broker compromise ⇒ evidence compromise |
| Future dependency | Every evidence-dependent CRI capability |
| Closure criteria | Architecture claims never assert broker-compromise immunity; optional future hardware/root-of-trust work separately authorized |
| Reverification | Threat-model consistency review |
| Decision owner | Principal Cryptographic Systems Architect + Security Assurance Lead |

---

##### F-TB-IR-04

| Field | Content |
|---|---|
| Finding ID | F-TB-IR-04 |
| Original finding | Default sync ingest without broker leaves app-mutable case-local artifacts (same-UID residual for non-broker deployments). |
| Severity | Medium |
| Affected component | Sync `ingestResearchArtifact` local artifacts path |
| Security boundary | Same-UID evidence mutation (non-broker mode) |
| Exploitability | App UID can mutate local artifact files when broker not used |
| Impact | Re-opens prior M3-class risk for non-broker deployments |
| Status (CRI-00) | `PENDING_AUTHORITY` — see `docs/cvr-01/cri-00/` |
| Classification (proposed) | **Foundational blocker for CRI-01** if CRI-01 is authorized without mandatory broker custody; otherwise **conditional risk** under broker-required deployments |
| Compensating controls | Mandate broker custody for research-intel workloads; `CVR_BROKER_REQUIRE`+SOCK; prohibit relying on local path for trusted conclusions |
| Residual exposure | Same-UID TOCTOU on local artifacts |
| Future dependency | **CRI-01 trust gate** (evidence lineage) |
| Closure criteria | CRI-01 scope either requires broker custody or documents non-broker mode as untrusted for integrity conclusions |
| Reverification | Independent OS + ingest-path probes under proposed CRI-01 config |
| Decision owner | Security Assurance Lead + CRI program owner |

---

##### F-TB-IR-05

| Field | Content |
|---|---|
| Finding ID | F-TB-IR-05 |
| Original finding | WebAuthn CI/test-mode injection path; production must use SimpleWebAuthn verify with real authenticator responses. |
| Severity | Medium |
| Affected component | WebAuthn service (`cvr/identity/webauthn.ts`); test mode |
| Security boundary | Reviewer authentication assurance |
| Exploitability | If test mode enabled in production, assurance can be forged |
| Impact | Authenticated review claims become invalid |
| Status (CRI-00) | `PENDING_AUTHORITY` — see `docs/cvr-01/cri-00/` |
| Classification (proposed) | **Conditional risk** — **foundational blocker** for production authenticated-review claims if test mode is reachable |
| Compensating controls | Refuse `CVR_IDENTITY_TEST_MODE` outside test; production WebAuthn finish path only |
| Residual exposure | Test-mode misuse |
| Future dependency | CRI milestones requiring authenticated human review |
| Closure criteria | Production config audit; test-mode hard-fail outside tests; optional independent WebAuthn e2e with real authenticator |
| Reverification | Production config probe + WebAuthn e2e |
| Decision owner | Security Assurance Lead |

---

##### F-TB-IR-06

| Field | Content |
|---|---|
| Finding ID | F-TB-IR-06 |
| Original finding | Software Ed25519 keys only; no HSM/hardware claim. |
| Severity | Low |
| Affected component | Review signing key store (`cvr/identity/keys.ts`) |
| Security boundary | Attestation key custody |
| Exploitability | Host compromise may expose software private keys |
| Impact | Attestation forging if signing keys stolen |
| Status (CRI-00) | `PENDING_AUTHORITY` — see `docs/cvr-01/cri-00/` |
| Classification (proposed) | **Operational limitation** |
| Compensating controls | File mode `0600`; host hardening; honest `hardwareBacked: false`; future HSM only if separately authorized |
| Residual exposure | Software key theft |
| Future dependency | Attestation trust for all CRI human-review conclusions |
| Closure criteria | Formal acceptance of software keys **or** authorized HSM integration + reverification |
| Reverification | Key-custody review |
| Decision owner | Security Assurance Lead |

---

##### F-TB-IR-07

| Field | Content |
|---|---|
| Finding ID | F-TB-IR-07 |
| Original finding | Windows OS isolation / named pipes not implemented. |
| Severity | Low |
| Affected component | Platform support for evidence isolation |
| Security boundary | OS identity isolation (Windows) |
| Exploitability | N/A on unsupported platform — claims must not assert Windows isolation |
| Impact | Cannot deploy TB-1 OS isolation claims on Windows |
| Status (CRI-00) | `PENDING_AUTHORITY` — see `docs/cvr-01/cri-00/` |
| Classification (proposed) | **Operational limitation** |
| Compensating controls | Document Linux-only isolation support; refuse Windows production claims |
| Residual exposure | Unsupported platform |
| Future dependency | Any Windows deployment of broker isolation |
| Closure criteria | Platform limitation accepted **or** Windows model implemented + independently reviewed |
| Reverification | Platform matrix review |
| Decision owner | CVR product owner |

---

##### F-TB-IR-08

| Field | Content |
|---|---|
| Finding ID | F-TB-IR-08 |
| Original finding | Partial coverage of X3/X8/X11/X12 choreography (streaming races, full IdP rotation matrix, multi-process restart, end-to-end demo script) relative to the full assignment matrix. |
| Severity | Low |
| Affected component | Adversarial test coverage |
| Security boundary | Assurance completeness |
| Exploitability | Untested edge races/rotation/restart scenarios may hide defects |
| Impact | Residual uncertainty in coverage, not a demonstrated break of verified probes |
| Status (CRI-00) | `PENDING_AUTHORITY` — see `docs/cvr-01/cri-00/` |
| Classification (proposed) | **Operational limitation** |
| Compensating controls | Expand probe matrix under separate authorization; keep coverage gaps visible |
| Residual exposure | Unknown unknowns in untested choreography |
| Future dependency | Assurance strength for CRI-01+ |
| Closure criteria | Targeted probe expansion + independent re-run **or** formal acceptance of coverage gap |
| Reverification | Expanded independent probe set |
| Decision owner | Adversarial Engineering Strategist + Security Assurance Lead |

---

### 5.6 Accepted limitations

Until Outcome B completes, **no finding is recorded here as CRI-00 “Accepted risk.”**  
IR pack residual visibility remains the historical record of verified-with-limitations.

### 5.7 Compensating controls

Summarized per finding in §5.5. Controls are **proposed/existing technical facts**, not automatic risk acceptance.

### 5.8 Future-work dependencies

| Finding | Blocks / constrains |
|---|---|
| F-TB-IR-01 | CRI-01 unless broker gate configured correctly |
| F-TB-IR-02 | Broker-trust assumptions for all CRI evidence paths |
| F-TB-IR-03 | Any claim denying broker-compromise impact |
| F-TB-IR-04 | **CRI-01** without mandatory broker custody (foundational for that scope) |
| F-TB-IR-05 | Production authenticated-review claims |
| F-TB-IR-06 | Attestation custody strength claims |
| F-TB-IR-07 | Windows deployments |
| F-TB-IR-08 | Assurance completeness narratives |

### 5.9 Authorization decision requirements (CRI-00)

A residual may be formally accepted only if:

1. Security impact is understood.
2. Affected boundaries are documented.
3. Threat assumptions are explicit.
4. Compensating controls are identified and validated.
5. Residual exposure remains visible.
6. An authorized owner approves.
7. Reassessment triggers are defined.

**Acceptance ≠ remediation.**

---

## 6. CRI-00 exit criteria and authorization gate

### Outcome A — Assurance review recorded

| Requirement | Status |
|---|---|
| Independent verdict `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` | **Met** (`ff9682c`) |
| Review pack + probes preserved | **Met** |
| Historical verdicts not rewritten | **Met** |

### Outcome B — Residual disposition completed

Proposed status when done: `CRI_00_RESIDUAL_DISPOSITION_COMPLETE`

| Requirement | Status |
|---|---|
| Each of F-TB-IR-01…08 has remediated / accepted / deferred / blocker designation | **Not met** — dossiers recommend actions; all decisions **`PENDING_AUTHORITY`** ([cri-00](../cvr-01/cri-00/residual-risk-disposition.md)) |
| Compensating controls documented for accepted items | N/A until owner accepts; controls proposed in dossiers |
| Blockers for dependent work explicit | Evaluated in dossiers; F-TB-IR-04/01/05 highlighted for CRI-01 |

**CRI-00 residual disposition is NOT complete.** Status: **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`**.

### CRI-01 authorization gate (dependency-based)

Before **separate** authorization of CRI-01, require a documented dependency assessment showing:

1. Research ingestion can preserve trustworthy source provenance.
2. Research-derived conclusions can retain evidence lineage.
3. Human review remains attributable.
4. Evidence-integrity protections remain effective.
5. Residual risks do not invalidate CRI-01’s specific trust requirements.
6. Any relevant accepted residual has documented compensating controls.

**Working constraint (planning, not authorization):**

- If CRI-01 will treat evidence as integrity-trusted, **F-TB-IR-04** (and misconfigured **F-TB-IR-01**) must be dispositioned such that broker custody is mandatory for that scope, **or** CRI-01 must be restricted to a documented untrusted/local-dev scope.
- Production authenticated review for CRI conclusions requires **F-TB-IR-05** disposition (test mode unreachable).

Residuals that do not affect CRI-01’s required trust properties need not automatically block CRI-01 (e.g., F-TB-IR-07 Windows if CRI-01 targets Linux-only).

---

## 7. Product vision

Cryptographic Resilience Intelligence (CRI) extends CVR-01 research assurance into a platform that can:

- Map algorithms to mathematical foundations and assumptions.
- Assess attack complexity without collapsing theory into “broken.”
- Detect mathematical-foundation concentration risk.
- Evaluate hybrid constructions honestly.
- Produce evidence-backed replacement readiness.

Every conclusion must remain bound to provenance, integrity, and (where required) authenticated human review—reusing the Phase 2 trust architecture rather than inventing a parallel trust engine.

---

## 8. CIRG case study (30 November 2026)

External source: [CIRG Initial Assessment of Anthropic’s Findings on Lattice Cryptography](https://cirg.org/statements/1/) (30 November 2026).

### Why it motivates CRI-01 / CRI-02

CIRG discusses structured vs unstructured lattices, a quantum quasi-polynomial asymptotic result affecting certain module-lattice problems, and explicitly separates:

| Distinction | CIRG posture (summary) |
|---|---|
| Asymptotic improvement | Significant for scaling behavior; does not by itself equal practical break |
| Concrete resource estimates | Attack cost described as galactic vs prior attacks for NIST params |
| Practical attack feasibility | Far short of compromising current NIST standards at present |
| Actual compromise of deployed parameter sets | **Not claimed** |

CIRG recommends continuing PQC transition, preferring higher security levels where feasible, hybrids across mathematical foundations, and agility.

### Roadmap constraints

- Do **not** claim CIRG proves ML-KEM or ML-DSA practically broken.
- Do **not** claim independent validation of Anthropic’s underlying research unless separately evidenced.
- Use the case study to justify **MATH-FOUNDATION-INTEL** and **ATTACK-COMPLEXITY-ASSESSMENT** as structured, evidence-state-aware capabilities.

---

## 9. CRI-01 — Mathematical Foundation Intelligence

| Field | Value |
|---|---|
| Capability | `MATH-FOUNDATION-INTEL` |
| Status | **`CRI_01_ARCHITECTURE_PROPOSAL_COMPLETE_PENDING_AUTHORIZATION`** — documentation proposal only; **implementation not authorized** |
| Architecture pack | [`docs/cri-01/architecture-proposal.md`](../cri-01/architecture-proposal.md) · [taxonomy](../cri-01/mathematical-foundation-taxonomy.md) · [domain model](../cri-01/parameter-aware-domain-model.md) · [claim semantics](../cri-01/scientific-claim-semantics.md) · [evidence model](../cri-01/research-evidence-model.md) · [trust dependencies](../cri-01/trust-dependency-analysis.md) |

### Objective

Build a mathematically precise representation of cryptographic algorithms and their underlying security assumptions.

### Required capabilities

- Algorithm-to-foundation mapping
- Mathematical problem taxonomy
- Structured versus unstructured lattice representation
- Parameter-set-aware modeling
- Security-assumption provenance
- Research relationship mapping
- Standardization maturity

### Initial case studies (proposed)

- ML-KEM
- ML-DSA
- SLH-DSA
- Relevant code-based schemes/candidates (maturity labeled)

### Acceptance criteria

An evaluator can identify the mathematical assumptions underlying an organizational cryptographic portfolio and trace every classification to supporting evidence.

### Trust prerequisites

Reuse CVR Phase 2 ingestion, provenance, integrity, review, and attestation. Satisfy CRI-00 CRI-01 gate (§6).

---

## 10. CRI-02 — Attack Complexity Assessment

| Field | Value |
|---|---|
| Capability | `ATTACK-COMPLEXITY-ASSESSMENT` |
| Status | **Proposal only — not authorized** |

### Objective

Connect mathematical findings to concrete attack estimates and practical parameter-set applicability.

### Required dimensions

Mathematical result; asymptotic/concrete complexity; classical/quantum models; time/memory; quantum resources; hardware/circuit assumptions; parallelization; parameter-specific applicability; experimental demonstration; practical exploitability.

### Proposed evidence states (multidimensional — not a severity ladder)

- `THEORETICAL`
- `ASYMPTOTIC`
- `CONCRETE_ESTIMATE`
- `EXPERIMENTALLY_DEMONSTRATED`
- `PRACTICALLY_EXPLOITABLE`

### Acceptance criteria

A reviewer can trace every practical-impact conclusion to the original mathematical result, exact parameter scope, resource assumptions, and supporting evidence.

### Dependency

Normally follows CRI-01 foundations; shared CVR evidence/review stack throughout.

---

## 11. CRI-03 — Cryptographic Diversity Intelligence

| Field | Value |
|---|---|
| Capability | `CRYPTO-DIVERSITY-INTEL` |
| Status | **Proposal only — not authorized** |

### Objective

Identify mathematical-foundation concentration in organizational cryptographic portfolios.

### Required capabilities

Algorithm-family and foundation concentration; shared assumptions/attack dependencies; standardization maturity; deployment criticality; alternative-family assessment; evidence-backed diversity recommendations.

### Acceptance criteria

An organization can identify meaningful mathematical concentration risk and understand limitations of proposed alternatives.

---

## 12. CRI-04 — Hybrid Security Assurance

| Field | Value |
|---|---|
| Capability | `HYBRID-ASSURANCE` |
| Status | **Proposal only — not authorized** |

### Objective

Determine whether hybrid constructions provide meaningful resilience when one component or foundation is weakened.

### Required capabilities

Mathematical diversity; combiner rationale; downgrade resistance; component/transcript binding; failure behavior; provider compatibility; independent interoperability evidence; performance/ops validation.

### Acceptance criteria

A reviewer can identify actual hybrid security properties and distinguish local tests from independent interoperability evidence.

---

## 13. CRI-05 — Cryptographic Agility and Replacement Readiness

| Field | Value |
|---|---|
| Capability | `CRYPTO-AGILITY` |
| Status | **Proposal only — not authorized** |

### Objective

Translate validated cryptographic findings into evidence-backed replacement readiness.

### Required capabilities

Dependency and algorithm/parameter usage mapping; alternative evaluation; mathematical diversity; compatibility/performance; replacement prerequisites; verification; rollback; continuous reassessment.

### Acceptance criteria

An organization can create a technically justified replacement-readiness assessment while preserving the complete research-to-decision evidence chain.

**Note:** This is **not** migration execution or Phase 3 organizational response orchestration.

---

## 14. Dependency graph

```mermaid
flowchart TD
    A["Phase 2 implementation complete\n6d236ce"] --> B["Independent review\nff9682c\nPHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS"]
    B --> C["CRI-00: Residual disposition\nOutcome B pending"]
    C --> D{"CRI-01 trust requirements\nsatisfied?"}
    D -->|Yes| E["CRI-01: Mathematical foundations\nproposal — not authorized"]
    D -->|No| F["Remediation or restricted scope"]
    F --> C
    E --> G["CRI-02: Attack complexity\nproposal"]
    G --> H["CRI-03: Cryptographic diversity\nproposal"]
    H --> I["CRI-04: Hybrid assurance\nproposal"]
    I --> J["CRI-05: Cryptographic agility\nproposal"]
```

### Parallelization notes

- CRI-02 depends on CRI-01 foundation objects for coherent attack binding, but taxonomy design spikes may proceed in parallel **only** under separate authorization and without production trust claims.
- CRI-03 may consume inventory/CBOM in parallel with early CRI-01 once foundation tags exist.
- CRI-04/CRI-05 depend on prior analytical maturity; do not skip evidence lineage.

Shared dependencies: CVR Phase 2 evidence integrity, provenance, authenticated review/attestation, retraction/staleness handling.

---

## 15. Milestone sequencing

| Order | Milestone | Nature | Gate |
|---|---|---|---|
| 0a | Phase 2 TBEAR implementation | Done | `6d236ce` |
| 0b | Independent review | Done | `ff9682c` / Outcome A |
| 0c | CRI-00 residual disposition | **In progress** — dossiers at `docs/cvr-01/cri-00/`; **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** | Outcome B incomplete (pending authority) |
| 1 | CRI-01 | Proposal | CRI-00 gate + separate authorization |
| 2 | CRI-02 | Proposal | Separate authorization |
| 3 | CRI-03 | Proposal | Separate authorization |
| 4 | CRI-04 | Proposal | Separate authorization |
| 5 | CRI-05 | Proposal | Separate authorization |

---

## 16. Cross-cutting architecture

Future CRI capabilities **must reuse** existing assurance architecture where appropriate:

- Research ingestion and source provenance
- Claim extraction / normalization / technical scope assessment
- Evidence integrity and broker custody (when required)
- Authenticated human review and Ed25519 attestation
- Append-only decision history
- Inventory and CBOM
- Retraction and stale-assessment handling

Do **not** create competing trust systems or duplicate evidence stores without documented justification.

Every capability must distinguish:

- Directly observed facts
- Research claims
- Mathematical interpretations
- Derived estimates
- Platform inferences
- Human judgments
- Unknowns

Preserve traceability from conclusions to source evidence.

---

## 17. Security and scientific integrity principles

1. Never let one truth stand in for another (evidence / research / identity / approval).
2. Valid signature ≠ current review; authenticated identity ≠ authorization; authorization ≠ scientific validity.
3. Asymptotic results ≠ practical breaks.
4. Residuals must remain visible; acceptance requires owners and controls.
5. Same-lineage review ≠ third-party certification.
6. No silent upgrades of historical verdicts.

---

## 18. Enterprise value

When authorized and built, CRI aims to help organizations:

- Understand **what math** their crypto rests on.
- Interpret research without panic or complacency.
- Detect foundation concentration.
- Evaluate hybrids and agility options with evidence trails.

Value is contingent on trust-preserving reuse of CVR Phase 2 boundaries.

---

## 19. Risks and unresolved decisions

| Item | Status |
|---|---|
| Formal CRI-00 disposition of F-TB-IR-01…08 | **Unresolved** |
| Whether CRI-01 mandates broker custody | **Unresolved** (recommended for integrity-trusted scope) |
| Unconflicted third-party re-review of TBEAR | Optional strengthening; not required to keep `ff9682c` historical verdict |
| HSM-backed attestation keys | Not authorized |
| Windows isolation | Not authorized |
| Phase 3 | **Unauthorized** |
| CRI-01…05 implementation | **Unauthorized** |

---

## 20. Historical assurance preservation

Each track remains independent; verdicts are not merged or retroactively upgraded:

| Track | Preservation |
|---|---|
| P0 / P0.1 | Preserve as recorded |
| PASS-ADV-15 | Preserve |
| INV-CUST | Preserve |
| SEM | Preserve |
| E2E trust boundary | Preserve |
| CVR-01 Phase 1 | Preserve |
| CVR-01 Phase 2 original review | Preserve (`10017a9` lineage) |
| Phase 2 High remediation | Preserve (`ea06838` / `8013b86`) |
| Phase 2 Medium hardening | Preserve (`6f10bcd` / `d1dd00b` → `PHASE_2_MEDIUM_HARDENING_VERIFIED_WITH_LIMITATIONS`) |
| Phase 2 Trust Boundary Elimination | Implementation `6d236ce` |
| Phase 2 Trust Boundary independent review | **`ff9682c` → `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS`** (this event) |

---

## 21. Explicit authorization boundaries

This roadmap update authorizes **documentation only**.

It does **not** authorize:

- CRI-01…CRI-05 implementation
- CVR-01 Phase 3
- Exposure / organizational risk scoring
- Migration execution
- Production integrations
- Automated cryptographic replacement
- Changes to the reviewed Phase 2 implementation
- Creation of implementation tickets as a side effect

Future work packages named here require **separate authorization**.

**Phase 3 remains unauthorized. `PHASE_3_AUTHORIZED` must not be used.**

---

## 22. Decision log and source references

| Date (UTC) | Decision | Reference |
|---|---|---|
| 2026-12-01 | TBEAR feature landed | `6d236ce` |
| 2026-12-01 | Independent TBEAR review recorded | `ff9682c`; verdict `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` |
| 2026-12-01 | CRI roadmap updated with residual disposition **gate** (Outcome B incomplete) | `308c315`; status `CRI_ROADMAP_UPDATED_WITH_PHASE_2_INDEPENDENT_VERDICT_AND_RESIDUAL_DISPOSITION_GATE` |
| 2026-12-01 | Baseline section re-verified: HEAD ≠ `ff9682c` after roadmap commit | Docs-only clarification; no CRI/Phase-3 implementation |
| 2026-12-01 | CRI-00 formal disposition dossiers prepared; all findings `PENDING_AUTHORITY` | `docs/cvr-01/cri-00/`; status `CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE` |

### Primary sources

- `docs/cvr-01/phase-2-trust-boundary-elimination/`
- `docs/cvr-01/phase-2-trust-boundary-independent-review/` (incl. `findings-and-limitations.md`, `independent-verdict.md`, `probes/`)
- `scripts/cvr-phase2-tbear-independent-review-probes.ts`
- Prior packs under `docs/cvr-01/phase-2-*`
- CIRG: https://cirg.org/statements/1/

---

## Documentation validation checklist

| Check | Result |
|---|---|
| `ff9682c` exists | Yes |
| Independent verdict string present in artifacts | Yes |
| All eight residual descriptions present | Yes (§5.5) |
| Severities match IR pack | Yes |
| No finding silently closed as CRI Accepted risk | Yes (all Open pending owner) |
| CRI-01 dependency gate defined | Yes (§6) |
| CRI-01…05 remain proposals | Yes |
| Phase 3 unauthorized | Yes |
| No implementation files changed by this assignment | Required at commit time |
| `CRI_00_RESIDUAL_DISPOSITION_COMPLETE` claimed? | **No** |
