# Next Assurance Milestone

**From:** Independent P0 reverification at `ab2494b`  
**Recommendation:** **Ready after specified remediation** (not yet ready for Competitive Benchmark v4)  
**Source:** [`p0-independent-reverification.md`](./p0-independent-reverification.md)

---

## 1. Gate before any v4 claims

Do **not** start **Competitive Benchmark v4: Evidence-Authenticated Migration Assurance** until:

1. **ADV-P0-001 (High)** — symlink / `realpath` path containment — is fixed in code with regression tests and **independently retested**.
2. **ADV-P0-003 (Medium)** — torn `durable-commit.json` fail-closed — is fixed (recommended same remediation train).
3. Prior Highs ADV-002 / ADV-003 remain green under negative tests (no silent regressions).

Only capabilities verified by independent review may be promoted as product differentiators.

---

## 2. Specified remediations (implementation train)

| Priority | Item | Acceptance |
|----------|------|------------|
| P0 | `lstat`/`realpath` containment; reject symlink escape for `runId` children and unsafe `storePath` | Symlink-preplaced slug throws; no write outside root |
| P0 | Catch corrupt commit JSON in verify path | Returns `ok: false`; never uncaught `SyntaxError` |
| P1 | Document + optional external trust-key path / operator pin for authenticity claims | Threat model updated; no claim that store-local HMAC stops same-UID writers |
| P2 | Consider `flock` or fd-based locks vs forged dead-PID files | Document if deferred |

Preserve all existing negative tests; add symlink + torn-commit cases to `test:assurance:p0` / adversarial suite.

---

## 3. Independent retest loop

Recommended sequence (from review skill):

1. ~~Independent P0 reverification~~ (**this document set**)
2. Remediation closure (code) — fix ADV-P0-001 / ADV-P0-003; keep negative tests
3. Independent retest — second reviewer reproduces fixes
4. **Then** Competitive Benchmark v4

---

## 4. Competitive Benchmark v4 scope (after gate)

Evaluate only **independently verified** capabilities:

1. Authenticated operation-bound evidence (with honest trust-boundary statements).
2. Independent policy enforcement (RSA/classical downgrade resistance).
3. Durable migration recovery (process-crash; no over-claim of power-loss).
4. Provider failure and downgrade resistance.
5. Cryptographic-state rollback integrity.
6. CBOM interoperability.
7. Enterprise adoption readiness (without production orchestration claims).

**Do not** begin v4 with production orchestration claims.  
**Do not** advertise HMAC authenticity as host-compromise-resistant.

---

## 5. From local assurance → production-oriented assurance

Remaining work beyond the symlink/commit fixes:

| Theme | Gap |
|-------|-----|
| Trust anchor | External or OS/KMS-backed MAC key; or mandatory out-of-band content pins |
| Secrets at rest | Seal/encrypt `private/keyring.json` (ADV-007) |
| Concurrency | Stronger than advisory PID locks for multi-host |
| Durability | Directory fsync / power-loss evidence if claiming OS-crash safety |
| Verifier TOCTOU | Optional lock or snapshot verify (ADV-008) |
| Operations | Audit logging, key rotation policy, multi-tenant isolation |

Local assurance at `0.1.0` remains a **vendor-neutral migration intelligence and evidence-validation layer** candidate once ADV-P0-001 is closed—not a certified production migration orchestrator.

---

## 6. Success criterion for “ready for next milestone”

- Independent retest: **no unresolved Critical or High**.
- ADV-002 / ADV-003 / string path containment still pass.
- Trust-key limitation explicitly documented (not marketed away).
- Full suite green; adversarial + p0 suites include symlink and torn-commit regressions.
