# Next Assurance Milestone

**Updated after:** ASSURE-P01-IR tip honesty land (store Independent Review **PASS_WITH_LIMITATIONS**)  
**Package:** `0.1.0`  
**Prior independent review (P0 Highs):** [`p0-independent-reverification.md`](./p0-independent-reverification.md) at docs commit `2e72f96`  
**P0.1 implementation evidence:** [`p0-1-remediation-summary.md`](./p0-1-remediation-summary.md)  
**P0.1 independent disposition:** [`p0-1-independent-reverification-disposition.md`](./p0-1-independent-reverification-disposition.md)

---

## Current status

| Gate | Status |
|------|--------|
| Prior High ADV-002 / ADV-003 | Independently closed at `ab2494b` |
| ADV-001 string traversal | Independently closed |
| ADV-P0-001 symlink escape | **Independently verified closed** — store IR **PASS_WITH_LIMITATIONS** (reviewed tip `1c4012e`; P0.1 code since `38091df`) |
| Torn durable-commit SyntaxError | **Independently verified closed** (fail-closed structured verify; same IR) |
| Competitive Benchmark v4 | **Not blocked on P0.1 IR** — P0.1 containment gate cleared with limitations. **Not started / not complete.** Execution still requires Coordinator re-cut; cite only independently verified capabilities + IR limitation list |

Implementer self-check for this honesty land: **NOT APPROVED** (docs sync only — does not self-approve production readiness, certification, or Bench v4 completion).

**Related (does not re-open or re-close P0.1 IR):** `MIG-ASSURE-READINESS-BIND` wires `demo:migration-readiness` to durable `migration/assurance` evidence for local-first single-op verification. That bind remains **local-first / single-op** and must **not** be read as production orchestration, host-compromise-resistant HMAC, or an unqualified **PASS** (limitations from ASSURE-P01-IR still apply).

---

## Closed milestone (reference)

### P0.1 — Independent Filesystem Containment and Durable Recovery Reverification

Independent Reviewer disposition (Project store `internal/assure-p01-independent-review.md`): **PASS_WITH_LIMITATIONS**.

Closed under that review:

1. ADV-P0-001 pre-placed `runId` / symlink `storePath` escape (fail closed; no external mutation).
2. Torn / malformed durable-commit paths (structured fail; no uncaught `SyntaxError`).
3. Prior High remediations still green under re-run suites + probes.
4. No new High/Critical findings on the reviewed tip.

Accepted / retained limitations (non-exhaustive — full list in disposition doc):

- **IR-P01-01 (Low)** — raw `atomicWrite` may `mkdir` through a symlink intermediate before reject; normal assurance APIs refuse unsafe paths first.
- Same-UID writer of `private/` can replace HMAC trust key + resign (store-local model).
- Advisory PID locks — not cryptographic / distributed.
- Process-crash consistency demonstrated; **power-loss / full directory durability** not certified.
- `O_NOFOLLOW` assumed (Linux/macOS); Windows not claimed.
- Privileged remount / bind-mount races cannot be fully eliminated in user space.
- Canonical **ASSURANCE-BOUNDARY** non-certification disclaimer intact.

Historical implementer checklist (pre-IR): [`p0-1-remediation-summary.md`](./p0-1-remediation-summary.md) § Independent verification.

---

## Immediate next milestone (after P0.1 IR)

### Competitive Benchmark v4 — Evidence-Authenticated PQC Migration Assurance

**Gate language:** P0.1 IR no longer blocks planning/citation honesty. **Do not** treat this document as Bench v4 authorization, execution, or completion. Start only after Coordinator re-cut.

Evaluate only independently verified capabilities:

1. Authenticated operation-bound evidence (honest trust-boundary statements).
2. Independent policy enforcement.
3. Durable migration recovery (process-crash; no over-claim of power-loss).
4. Provider failure and downgrade resistance.
5. Cryptographic-state rollback integrity.
6. CBOM interoperability.
7. Enterprise adoption readiness **without** production orchestration claims.

When citing P0.1 under v4: include the IR limitation list above.  
Do not begin v4 with production orchestration claims.  
Do not advertise store-local HMAC as host-compromise-resistant.

---

## Still deferred (accepted / roadmap)

- External / OS / KMS trust-key anchor
- Secrets-at-rest sealing for `private/keyring.json`
- Stronger-than-PID locking
- Power-loss durability evidence
- Verifier TOCTOU lock (ADV-008)
- Optional Worker micro-hardening for **IR-P01-01** (assert path components before recursive `mkdir` in `atomicWrite`)

## Explicit non-claims (honesty)

This tip honesty land does **not**:

- Invent CRI-00 A1–A5 owners or nonzero `ACCEPTED_RISK`
- Claim A1 custody, cryptographic agility, hybrid assurance, or Phase 3 org disposition **complete**
- Seal BENCH-02 holdout
- Declare production readiness, certification, or Bench v4 completion
- Self-approve the Independent Review verdict (store IR already recorded **PASS_WITH_LIMITATIONS**)
