# PARTIAL results and limitations (Round 3)

## Round-2 probe PARTIALs (still present)

| ID | Meaning | Security-relevant? |
|---|---|---|
| `R2-TB01-DIGFORGE` | Caller rewrites inventory `contentFingerprint` to match attacker-chosen on-disk bytes → re-hash succeeds → CONFIRMED | **Medium residual** — same-privilege **inventory custody** trust root, not observationKind bypass |
| `R2-TB02-REPOINT-DIG` | Repoint path **and** forge digest to a substitute intact file → CONFIRMED | **Medium residual** — same class as DIGFORGE |

Neither PARTIAL reopens TB-REV-02-R2 (classification rewrite). They document that the assess API trusts the inventory binding it is given.

## Round-3 PARTIAL

| ID | Meaning |
|---|---|
| `R3-PARTIAL-DIGFORGE` | Confirms DIGFORGE residual independently |

## Other limitations (not High reopen)

- NAT/LB same-SNI merge (TB-REV-04 Medium) — Round-1 probe PARTIAL REV-ID-03 unchanged.
- Integrity gate only rewrites decisive states; non-decisive states may carry `trusted=false`.
- Digest match ≠ sensor authenticity (PASS-ADV-15).
- No production-readiness or certification claim.
