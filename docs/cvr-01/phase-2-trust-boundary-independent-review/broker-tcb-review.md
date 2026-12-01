# Broker Trusted Computing Base Review

## What the broker now owns

The evidence broker is a **new TCB component**. Compromise of the broker process or `cvr-evidence` UID yields full evidence mutation authority. The implementation correctly does **not** claim protection against that class (OS-03, PRE-02).

## Verified properties

| Property | Probe | Disposition |
|---|---|---|
| Unauthenticated IPC rejected | BROKER-01 | Pass |
| Forged token rejected | BROKER-02 | Pass |
| Snapshot bytes stable after staging replace | BROKER-03 | Pass |
| No generic FS ops in `BrokerOp` | BROKER-04 | Pass |
| Path/staging ID escape denied | BROKER-05 | Pass |
| Digest mismatch fail-closed | BROKER-06 | Pass |
| Uncommitted staging ≠ committed evidence | BROKER-07 | Pass |
| App UID cannot write objects | OS-01 | Pass |
| Worker cannot write objects | OS-02 | Pass |
| Broker UID can write (TCB residual) | OS-03 | Pass / expected residual |

## TCB judgment

- **Same-UID application mutation** of protected store objects is denied under the tested Linux permission model — this addresses the prior M3 residual **within the OS boundary**.
- **IPC authentication** is HMAC-token based, not SO_PEERCRED. Token theft ⇒ broker API access. Filesystem ownership remains the primary mutation barrier. Accepted Medium residual.
- **Default ingest path** without broker still writes app-local artifacts (BYPASS-01). `CVR_BROKER_REQUIRE` alone does not force broker custody; `SOCK && REQUIRE` does (F-TB-IR-01). Accepted Medium documentation/enforcement nuance.

## Not claimed / not verified as eliminated

- Broker process compromise
- Root / kernel / storage-device compromise
- Windows isolation
- Complete elimination of all TOCTOU classes outside the app-UID boundary
