# P0 Remediation Closure Report

**Independent reverify HEAD:** `ab2494b`  
**Prior adversarial review HEAD:** `c0cf57b`  
**Remediation docs:** [`p0-security-remediation.md`](./p0-security-remediation.md)  
**Findings register:** [`adversarial-findings.md`](./adversarial-findings.md)  
**Method:** Negative tests against current code; no production edits.

Status vocabulary: Closed and independently verified · Remediated but not independently verified · Partially remediated · Still open · Accepted limitation · Superseded by a new finding.

---

## High findings

### ASSURE-ADV-001 — `runId` path traversal

| Item | Detail |
|------|--------|
| Claimed remediation | `assertSafeRunId` + `containedStorePath` |
| Negative test (would fail at `c0cf57b`) | `createAssuranceRunDir({ runId: "../escape-run" })` |
| Result at `ab2494b` | Throws `AssurancePathError` |
| Additional attacks | Absolute, separators, backslash, NUL, long IDs, `%2e%2e` — all rejected |
| Residual | Pre-placed **symlink** at safe slug escapes root (`privInEvil=true`); `storePath` symlink arg also escapes |
| Verdict | **Partially remediated** — string traversal **Closed and independently verified**; filesystem substitution **Still open** as **ADV-P0-001 (High)** |

### ASSURE-ADV-002 — Self-consistent evidence forgery

| Item | Detail |
|------|--------|
| Claimed remediation | Private HMAC trust receipt required |
| Negative test | Forge evidence+manifest without `private/trust-receipt` / key |
| Result | `verification_false` — authenticity failure |
| Tamper without re-HMAC | MAC mismatch |
| Verdict | **Closed and independently verified** under the store-local `private/` threat model |
| Residual | Same-UID `private/` writer can replace key+receipt (ADV-P0-002 Medium / accepted limitation) — does **not** reopen ADV-002’s unprivileged forgery class |

### ASSURE-ADV-003 — Policy-to-RSA rewrite

| Item | Detail |
|------|--------|
| Claimed remediation | `independentlyVerifyPolicy` + live negotiation / RSA ban |
| Negative test | Rewrite negotiated → `RSA-OAEP-SHA256`; rehash; also re-HMAC with attacker key |
| Result | Rejected (`Refusing downgrade … RSA` or binding failure) |
| Approved PQ / hybrid | `verification_true` |
| Empty negotiated | Fail closed |
| Verdict | **Closed and independently verified** |

---

## Medium findings

### ASSURE-ADV-004 — `skipLock` defeats isolation

| Item | Detail |
|------|--------|
| Remediation | Requires `PQC_ASSURANCE_ALLOW_SKIP_LOCK=1` |
| Tests | Without env → throw; with env → allowed; resume same gate |
| Verdict | **Closed and independently verified** (trusted-test boundary documented) |

### ASSURE-ADV-005 — Advisory PID locking

| Item | Detail |
|------|--------|
| Status | Dead-PID reclaim still works; forge dead-PID lock still steals |
| Verdict | **Accepted limitation** — cooperative multi-process, not cryptographic or distributed locking |

### ASSURE-ADV-006 — Multi-file not one transaction

| Item | Detail |
|------|--------|
| Remediation | `durable-commit.json` last + verify hashes |
| Tests | Missing/stale commit reject; resume after crash completes |
| Residual | Torn commit throws `SyntaxError` (ADV-P0-003) |
| Verdict | **Partially remediated** |

### ASSURE-ADV-007 — Secrets in `private/keyring.json`

| Item | Detail |
|------|--------|
| Status | Unchanged model; evidence export remains clean |
| Verdict | **Still open / Accepted limitation** (FS trust for secrets at rest) |

---

## Low / Informational

| ID | Prior | Verdict |
|----|-------|---------|
| ADV-008 Verifier without lock | Low | **Still open** — TOCTOU vs concurrent writer |
| ADV-009 PID reuse sticky lock | Low | **Still open** — not re-raced; prior analysis stands |
| ADV-010 Symlinks for storePath | Informational | **Superseded by ADV-P0-001 (High)** |
| ADV-011 Process ≠ crypto independence | Informational | **Superseded / refined** by trust-receipt model + Layer 3 |
| ADV-012 Post-rollback hybrid ciphertext retention | Informational | **Accepted limitation** (non-destructive design) |

---

## New findings (this review)

| ID | Severity | Title | Verdict |
|----|----------|-------|---------|
| ADV-P0-001 | High | Symlink escape of assurance root | **Still open** — blocks “ready for next milestone” |
| ADV-P0-002 | Medium | Trust-key substitution accepted as new anchor | **Accepted limitation** (document; optional external key later) |
| ADV-P0-003 | Medium | Torn durable-commit crashes verifier | **Still open** — fail-closed parse required |

---

## Negative-test evidence for prior Highs

```text
# ADV-001 string traversal
createAssuranceRunDir({ root, runId: "../escape-run" })
→ AssurancePathError

# ADV-002 forgery without receipt
write forged evidence+manifest → verifyAssuranceStore
→ ok=false authenticity

# ADV-003 RSA rewrite (+ optional re-HMAC)
negotiatedAlgorithm = RSA-OAEP-SHA256 → verify
→ ok=false independent policy / binding
```

Experiments also showed ADV-001 **symlink** residual must not be closed by documentation alone.

---

## Closure summary counts

| Class | Independently closed | Partial | Open / accepted / superseded |
|-------|----------------------|---------|------------------------------|
| Prior High (3) | 2 full (002, 003); 1 partial (001) | 1 | 1 new High residual |
| Prior Medium (4) | 1 (004) | 1 (006) | 2 accepted (005, 007) |
| Prior Low/Info (5) | — | — | as table above |

**Recommendation linkage:** Ready **after** fixing ADV-P0-001 (and preferably ADV-P0-003); see executive report.
