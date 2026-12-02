# Independent discovery review — decision summary

**HEAD:** `10141747d1035cdc6935c06b5a0f7e0eca141467`  
**Package:** `0.1.0`  
**Tests reproduced:** discovery 11/11 · full 254/254  
**Production code changed during review:** **No**

> **Later update (additive):** Store `DISC-ACCURACY-IR` later closed post-hardening re-verification with **PASS_WITH_LIMITATIONS** — tip disposition [`accuracy-hardening-independent-review-disposition.md`](./accuracy-hardening-independent-review-disposition.md). The decision below is the **frozen pre-hardening** summary only.

## Decision (exactly one)

### READY FOR DISCOVERY ACCURACY & INTELLIGENCE HARDENING

No unresolved *security-scope* blocker (unauthorized TLS is gated; private keys refused).  
Unresolved **High accuracy/semantic** defects exist; they are the **first work** of hardening (Priority 0), not reasons to expand scanners.

**Not** chosen: enterprise-ready / highly recommended for production migration decisions.

## Why this decision

| Supports hardening | Blocks “trust now” |
|--------------------|--------------------|
| Real scoped collectors + observation kinds | CBOM signatureAlgorithmRef wrong (ADV-DISC-001) |
| Partial failures & FS bounds work | Cert signature algorithm absent (ADV-DISC-002) |
| Demo/tests reproducible | Source comment FP with high priority (ADV-DISC-003) |
| Cloud correctly deferred | Confidence uncalibrated; identity conflates observations |

## Execution order (approved)

1. Freeze implementation drift unrelated to review findings.  
2. Triage ADV-DISC-* (defect vs limitation).  
3. Harden Priority 0 → 1 → 2 only.  
4. Re-run independent verification + labeled corpus.

## Product standard

Every migration recommendation must trace to a specific observation and its evidence — with uncertainty preserved when evidence is weak.
