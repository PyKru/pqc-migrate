# CRI-00 Approval-Ready Decision Records

| Field | Value |
|---|---|
| Assignment | `CRI-00-AUTHORITY-RESOLUTION-01` |
| Companion | [`decision-authority-matrix.md`](./decision-authority-matrix.md) |
| Disposition status | Still **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** |
| Authority mapping status | **`CRI_00_AUTHORITY_MAPPING_COMPLETE`** |
| Risk acceptances recorded | **0** |
| CRI-01 / Phase 3 | **Not authorized** |

Engineering default recommendations below are **not** owner decisions. Do **not** preselect `ACCEPTED_RISK`.

---

## Interim restrictions (enforceable bounds — evidence-based)

These restrictions are documented for operators and downstream consumers. They apply **until** A2/A3 authorities decide otherwise with recorded approval.

### Machine-readable interim restriction set

```yaml
# docs/cvr-01/cri-00 interim restrictions — NOT risk acceptance
schemaVersion: 2
# CRI-00 disposition honesty remediates IR-INT-01…03 lab gaps; still not production-verified.
# Historical IR at ff9682c preserved. See engineering-disposition-honesty.md.
status: INTERIM_PARTIAL_TECHNICAL_LAB
sourceFindings: [F-TB-IR-01, F-TB-IR-04, F-TB-IR-05]
independentReview: ff9682c
restrictions:
  - id: IR-INT-01
    finding: F-TB-IR-04
    enforcementClass: CONDITIONALLY_ENFORCEABLE
    productionVerified: false
    rule: >
      No integrity-trusted CRI/CVR research workflows may treat sync
      non-broker case-local artifacts as authoritative evidence.
      elevateSourceTrust(INTEGRITY_VERIFIED) requires a live broker-verified
      custody receipt (N-CRCR7-A1; MAC under CVR_BROKER_TOKEN after broker
      verifyEvidence) or CRI_IR_INT_01_LAB_OVERRIDE=1. Structured markers alone
      refuse (NODE_ENV=test is not automatic). A1 cryptographic custody is
      still not complete (token-possession / same-UID residuals).
    require: live_broker_verified_custody_or_lab_override_or_explicit_untrusted_scope
  - id: IR-INT-02
    finding: F-TB-IR-01
    enforcementClass: CONDITIONALLY_ENFORCEABLE
    productionVerified: false
    rule: >
      Operations that claim "broker required" must set CVR_BROKER_REQUIRE=1
      (sync ingest fails closed) or use ingestResearchArtifactWithBrokerCustody
      (SOCK+token required for the broker API).
    require: require_fail_closed_or_broker_api
  - id: IR-INT-03
    finding: F-TB-IR-05
    enforcementClass: HELPER_GATED_PLUS_PRODUCTION_REFUSE
    productionVerified: false
    rule: >
      CVR_IDENTITY_TEST_MODE helpers refuse when NODE_ENV=production.
      Production authenticated review requires real WebAuthn verification paths.
    require: test_helpers_refused_in_production
```

### Human-readable summary

| ID | Finding | Interim restriction |
|---|---|---|
| IR-INT-01 | F-TB-IR-04 | No integrity-trusted CRI workflows beyond broker-custody; `INTEGRITY_VERIFIED` elevation gated (lab PARTIAL) |
| IR-INT-02 | F-TB-IR-01 | Restrict “broker required” ops to `CVR_BROKER_REQUIRE=1` fail-closed sync ingest or broker custody API (SOCK+token for API) |
| IR-INT-03 | F-TB-IR-05 | Prohibit test-mode helpers in `NODE_ENV=production` reviewer workflows |

No additional interim restrictions invented beyond these evidence-backed items.

**Enforcement honesty:** Full per-restriction assessment is in [`interim-restriction-assurance.md`](./interim-restriction-assurance.md). Do not treat this YAML as proof that production deployments actively enforce IR-INT-01…03.

---

## Approval-ready records (per finding)

### F-TB-IR-01

| Field | Content |
|---|---|
| Original finding / severity (**historical @ `ff9682c`**) | REQUIRE alone does not block sync ingest; gate is SOCK∧REQUIRE. **Medium** |
| Engineering recommendation | **RESTRICT** (ops); lab **REMEDIATE** (REQUIRE fail-closed) shipped under CRI-00 honesty — not owner acceptance |
| Decision requested | Approve interim IR-INT-02 / acknowledge lab REMEDIATE; production verification; (not recommended) ACCEPT misconfiguration risk |
| Proposed decision owner role | A2: Production service owner + product security; A3 if accepting misconfig risk: product security owner |
| Actual owner | **UNKNOWN** |
| Evidence available | Historical BYPASS-02/03 @ `ff9682c`; current ARP-02/03; ingest gate code; honesty pack |
| Missing evidence | Production env inventory; named A2/A3 humans |
| Impact if accept risk | Operators may clear REQUIRE and regain local mutable ingest |
| Impact if reject acceptance | Keep REQUIRE fail-closed / broker API for broker-required workloads |
| Compensating controls | REQUIRE fail-closed sync gate; broker custody API (SOCK+token); ops runbooks |
| Reassessment triggers | Ingest gate code change; production incident involving local artifact trust |
| CRI-01 consequences | Integrity-trusted ingest needs IR-INT-02 |
| Approval / verification requirements | Dated A2 (and A3 if ACCEPT); A4 re-probe of gate |

**Default technical recommendation:** RESTRICT (do not ACCEPT).

---

### F-TB-IR-02

| Field | Content |
|---|---|
| Original finding / severity | No SO_PEERCRED; HMAC token IPC. **Medium** |
| Engineering recommendation | **RESTRICT** token custody; conditional ACCEPT only with validated custody |
| Decision requested | Approve token-custody controls; decide whether to fund peer-cred remediation |
| Proposed decision owner role | A3: product security + security architecture; A2: production service owner |
| Actual owner | **UNKNOWN** |
| Evidence available | LIM-02, BROKER-01/02, OS-01, IR docs |
| Missing evidence | Token custody audit; peer-cred design |
| Impact if accept risk | Token-readable peer can call broker API |
| Impact if reject acceptance | Require stronger IPC auth or isolation |
| Compensating controls | Secret store; FS `0700` objects; no peer-cred claims |
| Reassessment triggers | IPC redesign; token leak incident |
| CRI-01 consequences | Bound by controls; ban false peer-cred claims |
| Approval / verification requirements | A2/A3 package; A4 IPC + custody review |

**Default technical recommendation:** RESTRICT / conditional ACCEPT with controls (not blanket ACCEPT).

---

### F-TB-IR-03

| Field | Content |
|---|---|
| Original finding / severity | Broker UID/process can mutate evidence (TCB). **Medium** |
| Engineering recommendation | **ACCEPT** as visible TCB residual **only** with host controls + claim honesty |
| Decision requested | Formal visibility + host-hardening acceptance **or** defer pending platform program |
| Proposed decision owner role | A3: product security + security architecture |
| Actual owner | **UNKNOWN** |
| Evidence available | OS-03, PRE-02, broker-tcb-review.md |
| Missing evidence | Host hardening attestation; named A3 |
| Impact if accept risk | Broker compromise remains fatal to evidence trust (must stay visible) |
| Impact if reject acceptance | Implies seeking alternate trust anchor (HSM/root) — not currently authorized |
| Compensating controls | Least privilege; monitoring; no immunity claims |
| Reassessment triggers | Broker redesign; host compromise; new root-of-trust work |
| CRI-01 consequences | No blanket block if TCB visible |
| Approval / verification requirements | Explicit A3 rationale + reassessment trigger; A4 threat-model check |

**Default technical recommendation:** ACCEPT as **visible TCB** (owner must still approve); never silent.

---

### F-TB-IR-04

| Field | Content |
|---|---|
| Original finding / severity | Default sync ingest leaves app-mutable local artifacts. **Medium** |
| Engineering recommendation | **RESTRICT** — integrity-trusted paths require broker custody |
| Decision requested | Approve IR-INT-01; reject integrity-trusted non-broker mode |
| Proposed decision owner role | A2/A5: production + product security + CRI program; A3 only if accepting same-UID mutable evidence (discouraged) |
| Actual owner | **UNKNOWN** |
| Evidence available | BYPASS-01 (`mutable=true`); OS-01 contrast |
| Missing evidence | Deployment inventory of non-broker usage; named owners |
| Impact if accept risk | Re-opens same-UID integrity failure mode for “trusted” conclusions |
| Impact if reject acceptance | Mandate broker custody for integrity-trusted CRI/CVR |
| Compensating controls | Broker custody; REQUIRE fail-closed; INTEGRITY_VERIFIED elevation gate; label non-broker as untrusted |
| Reassessment triggers | Ingest architecture change; integrity incident |
| CRI-01 consequences | **Blocks integrity-trusted CRI-01** without broker scope |
| Approval / verification requirements | A2 restriction approval; A4 config/OS probes under CRI-01 scope |

**Default technical recommendation:** RESTRICT (do not ACCEPT for integrity-trusted work).

---

### F-TB-IR-05

| Field | Content |
|---|---|
| Original finding / severity | WebAuthn CI/test-mode injection path. **Medium** |
| Engineering recommendation | **RESTRICT** — IR-INT-03; optional REMEDIATE startup fail-closed (separate auth) |
| Decision requested | Approve production test-mode prohibition |
| Proposed decision owner role | A2: IAM + production service owner; A3 if accepting test-mode in prod (discouraged) |
| Actual owner | **UNKNOWN** |
| Evidence available | PRE-04; test-mode usage in IR probes; webauthn module test helpers |
| Missing evidence | Prod env scan; real-authenticator e2e |
| Impact if accept risk | Forged authenticated reviews if test mode reachable |
| Impact if reject acceptance | Enforce CI-only test mode; real WebAuthn in prod |
| Compensating controls | Env policy; refuse test helpers outside tests |
| Reassessment triggers | Authn stack change; auth incident |
| CRI-01 consequences | Blocks prod authenticated-review capability if unrestricted |
| Approval / verification requirements | A2 approval; A4 config probe (+ e2e if claiming prod authn) |

**Default technical recommendation:** RESTRICT (do not ACCEPT).

---

### F-TB-IR-06

| Field | Content |
|---|---|
| Original finding / severity | Software Ed25519 keys only; no HSM. **Low** |
| Engineering recommendation | **ACCEPT** as operational limitation with honest labeling **or** REMEDIATE via future HSM (separate) |
| Decision requested | Accept software-key residual with host controls **or** fund HSM |
| Proposed decision owner role | A3: product security owner |
| Actual owner | **UNKNOWN** |
| Evidence available | LIM-01; key-management docs; ATT-06 revocation behavior |
| Missing evidence | Org key-custody policy; HSM availability |
| Impact if accept risk | Host compromise may forge attestations |
| Impact if reject acceptance | Require HSM/hardware custody program |
| Compensating controls | `0600` keys; host hardening; revocation |
| Reassessment triggers | Key leak; HSM adoption |
| CRI-01 consequences | No material block if residual visible |
| Approval / verification requirements | A3 package; A4 key-custody review |

**Default technical recommendation:** ACCEPT with visibility (owner must approve) — not preselected as done.

---

### F-TB-IR-07

| Field | Content |
|---|---|
| Original finding / severity | Windows OS isolation / named pipes not implemented. **Low** |
| Engineering recommendation | **RESTRICT** platform claims to Linux isolation; ACCEPT gap as ops limitation |
| Decision requested | Approve Linux-only isolation claims for production |
| Proposed decision owner role | A2/A3: product owner + product security |
| Actual owner | **UNKNOWN** |
| Evidence available | platform-limitations.md; Linux OS-01…03 |
| Missing evidence | Any Windows implementation (none) |
| Impact if accept risk | Windows unsupported for TB-1 isolation |
| Impact if reject acceptance | Authorize Windows isolation project |
| Compensating controls | Platform matrix; refuse Windows isolation claims |
| Reassessment triggers | Windows support request |
| CRI-01 consequences | No material Linux CRI-01 block |
| Approval / verification requirements | A2/A3 platform decision |

**Default technical recommendation:** RESTRICT claims / ACCEPT platform gap (owner approval required).

---

### F-TB-IR-08

| Field | Content |
|---|---|
| Original finding / severity | Partial X3/X8/X11/X12 coverage. **Low** |
| Engineering recommendation | **DEFER_PENDING_EVIDENCE** for completeness claims; keep gaps visible |
| Decision requested | Accept coverage gap with visibility **or** authorize probe expansion |
| Proposed decision owner role | A3: product security; A1/A4 for probe expansion |
| Actual owner | **UNKNOWN** |
| Evidence available | 43/43 probe pack; limitations wording |
| Missing evidence | X3/X8/X11/X12 expanded independent probes |
| Impact if accept risk | Residual uncertainty in untested choreography |
| Impact if reject acceptance | Fund expanded adversarial coverage |
| Compensating controls | Visible limitations; no “full matrix closed” claims |
| Reassessment triggers | New probe pack; assurance language change |
| CRI-01 consequences | No blanket block if gaps visible |
| Approval / verification requirements | A3 for ACCEPT gap; A4 for expanded probes |

**Default technical recommendation:** DEFER_PENDING_EVIDENCE (not ACCEPTED_RISK).

---

## CRI-01 authorization readiness (not authorization)

### Capability dependency matrix

| CRI-01 capability area | Broker-custody assurance required? | Prod authenticated review required? | Interim restrictions apply? | Status pending approvals |
|---|---|---|---|---|
| Algorithm–foundation taxonomy (local/synthetic fixtures, no integrity-trusted external evidence claims) | No* | No | Document non-authoritative evidence | **Could be considered for narrow future scope** after A5 — still **not authorized now** |
| Ingest of external research as integrity-trusted evidence | **Yes** | Optional | IR-INT-01, IR-INT-02 | **Disabled** for integrity-trusted use until A2/A5 |
| Binding conclusions to broker-verified digests | **Yes** | Optional | IR-INT-01 | **Disabled** without broker scope |
| Production human review + signed attestation of CRI conclusions | Yes (if evidence trusted) | **Yes** | IR-INT-03 | **Disabled** for production authn until A2/A5 |
| Publishing assurance claims (“independently verified platform”) | N/A | N/A | Visibility of F-TB-IR-03/06/08 | Requires honest limitation language; third-party still separate |

\*Even “local taxonomy” work must not imply Phase-2 OS isolation or production authn unless those boundaries are in scope.

### Narrow-scope future recommendation (non-binding)

A **narrowly scoped** CRI-01 authorization *could eventually* be considered **without** accepting every residual risk **if**:

1. Interim restrictions IR-INT-01…03 remain enforced;
2. Integrity-trusted evidence paths require broker custody;
3. Production authenticated review remains out of scope **or** IR-INT-03 is owner-approved and verified;
4. F-TB-IR-03/06/08 remain visible in claims;
5. A5 owners explicitly authorize that narrow scope.

This assignment **does not** grant that authorization.

### Must remain disabled pending approval

- Integrity-trusted non-broker ingest workflows
- Production reviewer auth with `CVR_IDENTITY_TEST_MODE`
- CRI-01 program authorization as a whole
- Any claim that CRI-00 disposition is complete

---

## Remaining conditions for CRI-00 disposition completion

1. Name verified humans/committees for A1–A5 (or documented role appointments).
2. Record dated decisions per finding (RESTRICT / REMEDIATE / ACCEPTED_RISK / DEFER).
3. Attach approval evidence; never convert recommendations into acceptance silently.
4. Perform required A4 verification for closures.
5. Only then set `CRI_00_RESIDUAL_DISPOSITION_COMPLETE`.
