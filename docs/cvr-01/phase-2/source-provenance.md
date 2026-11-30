# Source Provenance

## Authenticity states

`AUTHENTICATED` · `UNVERIFIED` · `AUTHENTICATION_FAILED` · `UNAVAILABLE` · `REQUIRES_REVIEW`  
(Phase 1 aliases retained: `ALLOWLISTED_LOCAL`, `UNAVAILABLE_SOURCE`, `REJECTED`, …)

## Rules

- Allowlisting ≠ scientific validity.
- Digest binding enables independent re-verification of stored bytes.
- Correction / retraction / supersession are explicit disclosure fields; prior records are preserved.
- Source categories include NIST, CISA, NSA, IACR, ePrint, peer-reviewed, CVE/NVD, vendor, responsible disclosure, library maintainers, synthetic-lab — most remote adapters remain **disabled**.

## Trust boundary

Artifact integrity verification is digest equality within the CVR case store boundary. It reuses Phase 1 persistence/CAS/history; it does not create a new trust-anchor system. PASS-ADV-15 / INV-CUST remain separate tracks.
