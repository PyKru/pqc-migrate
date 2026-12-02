# P0.1 Independent Reverification — Tip Disposition

**Purpose:** Tip-facing honesty record that the ASSURE-P01-IR Independent Review closed P0.1 containment / durable-recovery blockers with limitations.  
**Package:** `0.1.0`  
**This document is not** the Independent Review artifact, production readiness, certification, or Bench v4 completion.

| Field | Value |
|-------|--------|
| Review task | `ASSURE-P01-IR` |
| Store IR (authoritative verdict) | Project store `internal/assure-p01-independent-review.md` |
| Verdict | **PASS_WITH_LIMITATIONS** |
| Reviewed tip (IR) | `origin/main` @ `1c4012e6296fad99dc9568f6850b989e98015e0d` |
| P0.1 impl commit (ancestor) | `38091dff696d2c6e5db0a3e6915d286fedec8a5a` |
| Pre-remediation tip | `ab2494b` |
| Tip honesty land | Docs/register sync only — implementer **NOT APPROVED** / no self-approval of IR |

---

## What was independently closed

| Finding | Disposition |
|---------|-------------|
| ADV-P0-001 pre-placed `runId` symlink escape | **Closed** |
| ADV-P0-001 symlink `storePath` escape | **Closed** |
| Nested checkpoint / trust-key / commit / dest symlink escapes | **Closed** |
| Torn / empty / schema / mismatch durable-commit fail-closed | **Closed** (no uncaught `SyntaxError`) |
| Prior ADV-001 string traversal / ADV-002 forgery / ADV-003 policy RSA rewrite | **Still closed** |

Suite evidence recorded by IR at reviewed tip: `test:assurance` 12/12 · `test:assurance:adversarial` 18/18 · `test:assurance:p0` 7/7 · `test:assurance:p0-1` 19/19 · full `npm test` green (suite grown beyond historical ≥243 criterion).

---

## Accepted limitations (must travel with any P0.1 / Bench v4 citation)

1. **IR-P01-01 (Low)** — `atomicWrite` may create an empty directory through a symlink intermediate before rejecting; file body is not written through the link; normal assurance APIs refuse unsafe paths before returning a write path.
2. Same-UID writer of `private/` can replace HMAC trust key + resign (store-local model).
3. Advisory PID locks — not cryptographic / distributed.
4. Process-crash consistency demonstrated; power-loss / full directory durability **not** certified.
5. `O_NOFOLLOW` assumed (Linux/macOS); Windows not claimed.
6. Privileged remount / bind-mount races cannot be fully eliminated in user space.
7. Canonical [`ASSURANCE-BOUNDARY`](../evidence/external/ASSURANCE-BOUNDARY.md) non-certification disclaimer intact.

---

## Competitive Benchmark v4 gate language

- P0.1 IR **no longer blocks** honest planning/citation of independently verified containment properties.
- Bench v4 remains **not started / not complete** and still requires **Coordinator re-cut** before execution.
- Any v4 citation of P0.1 **must** include the limitation list above.
- Store-local HMAC **≠** host-compromise resistance.
- No production orchestration / fleet claims.

---

## Explicit non-claims

- Not production readiness or third-party certification.
- Does not invent CRI-00 owners or `ACCEPTED_RISK`.
- Does not claim A1 custody, cryptographic agility, hybrid assurance, or Phase 3 org disposition complete.
- Does not seal BENCH-02 holdout.
- Does not replace or weaken ASSURANCE-BOUNDARY.
