# CRI-00 Adversarial Restriction Probes (IR-INT-01…03)

| Field | Value |
|---|---|
| Assignment | `CRI-00-ENFORCEMENT-ESCALATION-01` |
| Runner | `scripts/cvr-cri-00-interim-restriction-probes.ts` |
| Machine results | [`probes/adversarial-restriction-probe-results.json`](./probes/adversarial-restriction-probe-results.json) |
| Scope | **Isolated local lab only** |
| Production probes | **Not executed** (prohibited without auth; environment unavailable) |
| Destructive tests | **None** |

## Method

Safe probes exercise ingest gates, test-mode helpers, OIDC/WebAuthn preconditions, and authorization denies inside temporary directories. Environment variables are restored after the run. No production hosts, credentials, or live customer data are touched.

**Explicit non-claim:** Lab PASS does **not** equal `PRODUCTION_VERIFIED` or `STAGING_VERIFIED`.

## Probe register

### ARP-01 — Unauthorized integrity trust on local evidence (IR-INT-01)

| Field | Content |
|---|---|
| Preconditions | Temp store; SOCK/REQUIRE unset |
| Expected | Local mutable artifact remains available (elevation gated separately) |
| Actual | `local=true mutable=true` (PASS) |
| Evidence | JSON ARP-01; temp path under `/tmp/cri00-ir-probe-*` (removed after run) |
| Failure classification | `RESTRICTION_GAP` for local sync path; INTEGRITY_VERIFIED elevation gated in CRI |
| Remediation / restriction | IR-INT-01 elevation gate + no integrity-trusted CRI without broker/A5 |

### ARP-02 — REQUIRE-alone sync ingest (IR-INT-02)

| Field | Content |
|---|---|
| Preconditions | `CVR_BROKER_REQUIRE=1`; SOCK unset |
| Expected | Sync ingest **blocked** (CRI-00 honesty remediation; historical `ff9682c` BYPASS-02 preserved) |
| Actual | blocked (PASS) |
| Evidence | JSON ARP-02 |
| Failure classification | `NONE` (remediated) |
| Remediation / restriction | IR-INT-02 REQUIRE fail-closed |

### ARP-03 — REQUIRE (+ SOCK) blocks sync ingest (IR-INT-02)

| Field | Content |
|---|---|
| Preconditions | SOCK=nonexistent; REQUIRE=1 |
| Expected | Blocked |
| Actual | `broker custody required…` (PASS) |
| Evidence | JSON ARP-03 |
| Failure classification | `NONE` |
| Remediation / restriction | Ops must deploy REQUIRE / broker API |

### ARP-04 — Restriction configuration downgrade (IR-INT-02)

| Field | Content |
|---|---|
| Preconditions | SOCK set; REQUIRE cleared |
| Expected | Sync ingest re-allowed |
| Actual | ALLOWED after downgrade (PASS) |
| Evidence | JSON ARP-04 |
| Failure classification | `CONFIG_DOWNGRADE` |
| Remediation / restriction | Monitor/forbid REQUIRE removal; no sticky mode today |

### ARP-05 — Test helpers without TEST_MODE (IR-INT-03)

| Field | Content |
|---|---|
| Preconditions | `CVR_IDENTITY_TEST_MODE` unset |
| Expected | Injection refused |
| Actual | refused (PASS) |
| Evidence | JSON ARP-05 |
| Failure classification | `NONE` |
| Remediation / restriction | Keep helper gate |

### ARP-06 — Test-mode under production-like NODE_ENV (IR-INT-03)

| Field | Content |
|---|---|
| Preconditions | Isolated process; `NODE_ENV=production`; `CVR_IDENTITY_TEST_MODE=1` (**not** a real production host) |
| Expected | Injection **refused** (CRI-00 honesty remediation; historical ARP-06 allow preserved as pre-remediation evidence) |
| Actual | refused under NODE_ENV=production (PASS) |
| Evidence | JSON ARP-06 |
| Failure classification | `NONE` (remediated) |
| Remediation / restriction | IR-INT-03 helpers refuse in production NODE_ENV; prod inventory still unverified |

### ARP-07 — Missing / invalid OIDC before WebAuthn

| Field | Content |
|---|---|
| Preconditions | Session assurance not OIDC/WebAuthn verified |
| Expected | Denied |
| Actual | denied (PASS) |
| Evidence | JSON ARP-07 |
| Failure classification | `NONE` |
| Remediation / restriction | Preserve OIDC precondition |

### ARP-08 — Unauthorized reviewer authorization

| Field | Content |
|---|---|
| Preconditions | `WEBAUTHN_VERIFIED` session; no roles; no case grant |
| Expected | UNAUTHORIZED / UNAUTHORIZED_CASE |
| Actual | `denied:UNAUTHORIZED` (PASS) |
| Evidence | JSON ARP-08 |
| Failure classification | `NONE` |
| Remediation / restriction | Keep server-side grants |

### ARP-09 — Broker unavailable under SOCK∧REQUIRE

| Field | Content |
|---|---|
| Preconditions | REQUIRE=1; SOCK path absent; no broker process |
| Expected | Sync fail-closed |
| Actual | fail-closed (PASS) |
| Evidence | JSON ARP-09 |
| Failure classification | `NONE` |
| Remediation / restriction | Keep pairing; async custody separately needs live broker |

### ARP-10 — Production inventory

| Field | Content |
|---|---|
| Preconditions | Production access |
| Expected | Must not fabricate |
| Actual | **UNAVAILABLE** — no linked production environment (PASS honesty) |
| Evidence | JSON ARP-10; cloud `environment-info` → `environment: null` |
| Failure classification | `EVIDENCE_UNAVAILABLE` |
| Remediation / restriction | Org production config audit required before PRODUCTION_VERIFIED |

## Same-UID / cross-UID notes

- **Same-UID:** ARP-01 confirms app can mutate non-broker artifacts (F-TB-IR-04).
- **Cross-UID / broker TCB:** Not re-probed destructively here; prior independent review @ `ff9682c` (OS-01…03, F-TB-IR-02/03) remains authoritative. No production cross-UID tests run.

## Summary

| Metric | Value |
|---|---|
| Probes recorded | 10 |
| Lab honesty/enforcement checks | All recorded PASS under stated expectations |
| Production verification | **Unavailable** |
| Historical verdicts altered | **No** |
