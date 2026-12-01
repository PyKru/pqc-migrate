# Findings and Limitations

## Open / accepted findings

| ID | Severity | Status | Summary |
|---|---|---|---|
| F-TB-IR-01 | **Medium** | **Accepted limitation** | `CVR_BROKER_REQUIRE=1` alone does not block sync local ingest; enforcement is `CVR_EVIDENCE_BROKER_SOCK && CVR_BROKER_REQUIRE=1`. Docs that imply REQUIRE alone can overstate the gate. Operators must set both. |
| F-TB-IR-02 | **Medium** | **Accepted residual** | No SO_PEERCRED; IPC trusts HMAC deployment token. Token-readable same-UID peer can call broker API; object mutation still denied by FS ownership when store is `0700` `cvr-evidence`. |
| F-TB-IR-03 | **Medium** | **Accepted residual (TCB)** | Compromised broker UID/process can mutate evidence. Not a defect vs claims — must remain visible. |
| F-TB-IR-04 | **Medium** | **Accepted residual** | Default sync ingest without broker leaves app-mutable case-local artifacts (same-UID residual for non-broker deployments). |
| F-TB-IR-05 | **Medium** | **Accepted residual** | WebAuthn CI/test-mode injection path; production must use SimpleWebAuthn verify with real authenticator responses. |
| F-TB-IR-06 | **Low** | **Accepted** | Software Ed25519 keys only; no HSM/hardware claim. |
| F-TB-IR-07 | **Low** | **Accepted** | Windows OS isolation / named pipes not implemented. |
| F-TB-IR-08 | **Low** | **Accepted** | Partial coverage of X3/X8/X11/X12 choreography (streaming races, full IdP rotation matrix, multi-process restart, end-to-end demo script) relative to the full assignment matrix. |

## Critical / High open defects

**None identified** that break the claimed OS boundary or authenticated attestation properties under the tested configuration.

## What must not be hidden behind PASS

- Broker is TCB.
- Token IPC ≠ peer-cred IPC.
- Optional broker leaves a local same-UID path.
- This review is same-lineage COI — not third-party certification.

## Phase 3

**Not authorized.** Passing this review does not authorize organizational asset matching, exposure determination, risk scoring, response planning, or migration execution.
