# NAT / load-balancer identity residual (TB-REV-04)

Round-1 probe **REV-ID-03** remains **PARTIAL** on tip `e4b48a8`:

- Two backend IPs behind the same SNI / VIP still collapse to **one** `tls-endpoint` service id under the current key (`endpoint` + `environment`).
- Cryptographic conflicts (e.g. differing negotiated key exchange) are **recorded**, not silently discarded.

## Independent assessment (no forced conclusion)

This is an **identity granularity / ambiguity** limitation, not a regression of the fingerprint-collapse fix (E2E-EXP-02). Distinct endpoints and environments still separate. Shared-certificate material remains a separate certificate asset.

**Do not** treat the merge as proof that backends are the same service in an operational sense. **Do not** invent a stronger identity key in this review-only phase.

**Severity:** Medium residual (TB-REV-04), out of the TB-REV-01/02/03 High closure scope unless product requirements expand service identity.
