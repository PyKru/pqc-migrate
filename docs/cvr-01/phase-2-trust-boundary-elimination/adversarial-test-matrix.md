# Adversarial Test Matrix

**Suite:** `npx vitest run tests/unit/cvr/phase2-trust-boundary-elimination.test.ts`  
**Result (this freeze):** 29 passed, 0 failed, 0 skipped. OS-isolation cases (E1/E3/X2) use a sudo-backed temp fixture (`cvr-evidence` / `cvr-worker` + mode `0700` objects); they fail closed if passwordless sudo is unavailable — they are not skipped.

## Evidence isolation (TB1 / E*)

| ID | Test | Result |
|---|---|---|
| TB1-R1 / E1 | App UID cannot write objects | PASS (OS) |
| TB1-R2 / E7 | Path escape | PASS |
| TB1-R4 / E3 | Worker write denial | PASS (OS) |
| TB1-R5 / E4/E5 | Bad MAC / forged frame | PASS |
| TB1-R6 / E6 | Crash before commit | PASS |
| TB1-R7 / X10 | Broker compromise residual documented | DOCUMENTED |
| TB1-R8 / X1 | App cannot forge authenticated approval | PASS |
| X2 | Same-UID sibling mutation denied | PASS (OS) |

## Immutable snapshots (TB3 / E9–E16)

| ID | Result |
|---|---|
| TB3-R1 / E9 staging replace after commit | PASS |
| TB3-R2 / E2 content-address overwrite | PASS |
| TB3-R5 / E13 manifest substitution | PASS |
| TB3-R10 / E16 digest mismatch | PASS |
| E11/E12/E14/E15 | Covered by design + restart/re-verify; see limitations |

**Race sync:** explicit barriers (commit-before-mutate); no sleep-only races. Repetitions: single deterministic pass per ID (OS permission tests are process-isolated).

## OIDC (I*)

| ID | Result |
|---|---|
| I1 issuer | PASS |
| I2 audience | PASS |
| I4 expiry | PASS |
| I5 nonce | PASS |
| I6 state | PASS |
| I7 PKCE | PASS |
| I8 redirect | PASS |
| I9 malicious JWKS host | PASS |
| I12 email collision | PASS |
| I14 session expiry | PASS |
| I3/I10/I11/I13/I15 | Library fail-closed / documented |

## WebAuthn (W*)

| ID | Result |
|---|---|
| W1 invalid challenge | PASS |
| W6 unknown credential | PASS |
| W7 revoked credential | PASS |
| W2–W5, W8–W10 | Library + policy; full browser authenticator residual |

## Authorization (A*)

| ID | Result |
|---|---|
| A1 unauthorized | PASS |
| A2 case access | PASS |
| A3 role escalation | PASS |
| A7 SoD admin-only | PASS |
| A4–A6/A8 | Policy covered / related paths |

## Attestation (S*)

| ID | Result |
|---|---|
| S1 raw COMPLETED | PASS |
| S2–S3 tamper | PASS |
| S6 revoked key | PASS |
| S7 cross-case | PASS |
| S9/X6 stale assessment | PASS |
| S10/X7 retraction | PASS |
| S12 rotation | PASS |
| S14 unsupported alg | PASS |
| S4/S5/S8/S11/S13 | Covered by verify paths |

## Combined (X*)

| ID | Result |
|---|---|
| X1 compromised app / forged auth | PASS |
| X2 same-UID | PASS (OS) |
| X4 identity forgery | PASS |
| X5 unauthorized authenticated | PASS |
| X6 stale signed approval | PASS |
| X7 retraction | PASS |
| X9 signing-key compromise | PASS |
| X10 broker compromise | DOCUMENTED residual |
| X3/X8/X11/X12 | Partial — see limitations |

## Historical regression

`npx vitest run tests/unit/cvr/phase2-` → **110 passed / 0 failed**.
