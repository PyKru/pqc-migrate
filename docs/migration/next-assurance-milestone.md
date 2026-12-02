# Next Assurance Milestone

**Updated after:** P0.1 filesystem containment & durable recovery implementation  
**Package:** `0.1.0`  
**Prior independent review:** [`p0-independent-reverification.md`](./p0-independent-reverification.md) at docs commit `2e72f96`  
**Implementation evidence:** [`p0-1-remediation-summary.md`](./p0-1-remediation-summary.md)

---

## Current status

| Gate | Status |
|------|--------|
| Prior High ADV-002 / ADV-003 | Independently closed at `ab2494b` |
| ADV-001 string traversal | Independently closed |
| ADV-P0-001 symlink escape | **Implemented + regression-tested — awaiting independent reverification** |
| Torn durable-commit SyntaxError | **Implemented + regression-tested — awaiting independent reverification** |
| Competitive Benchmark v4 | **Blocked** until P0.1 independent closure |

Implementer recommendation: **Ready for independent reverification.**  
Do **not** claim independent closure from this document alone.

**Related (does not close P0.1 IR):** `MIG-ASSURE-READINESS-BIND` wires `demo:migration-readiness` to durable `migration/assurance` evidence for local-first single-op verification. That bind must **not** be read as independently verified P0.1 containment — `ASSURE-P01-IR` remains the gate.

---

## Immediate next milestone

### P0.1 — Independent Filesystem Containment and Durable Recovery Reverification

A separate reviewer must:

1. Reproduce both original vulnerabilities against the previous implementation (`ab2494b` / `2e72f96`).
2. Confirm the attacks fail against the new implementation (error **and** no external mutation).
3. Inspect filesystem protections (`lstat` / `O_NOFOLLOW` / re-check before rename) and commit protocol directly.
4. Challenge symlink replacement between validation and use.
5. Challenge recovery crash windows and malformed markers.
6. Retest the original three High remediations.
7. Confirm no new High or Critical findings.
8. Re-run the full test suite (expect ≥243 green at this train).

Instructions: [`p0-1-remediation-summary.md`](./p0-1-remediation-summary.md) § Independent verification.

---

## After independent P0.1 closure only

### Competitive Benchmark v4 — Evidence-Authenticated PQC Migration Assurance

Evaluate only independently verified capabilities:

1. Authenticated operation-bound evidence (honest trust-boundary statements).
2. Independent policy enforcement.
3. Durable migration recovery (process-crash; no over-claim of power-loss).
4. Provider failure and downgrade resistance.
5. Cryptographic-state rollback integrity.
6. CBOM interoperability.
7. Enterprise adoption readiness **without** production orchestration claims.

Do not begin v4 with production orchestration claims.  
Do not advertise store-local HMAC as host-compromise-resistant.

---

## Still deferred (accepted / roadmap)

- External / OS / KMS trust-key anchor
- Secrets-at-rest sealing for `private/keyring.json`
- Stronger-than-PID locking
- Power-loss durability evidence
- Verifier TOCTOU lock (ADV-008)
