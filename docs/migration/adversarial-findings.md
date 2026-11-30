# Adversarial assurance findings register

**Review ID:** `pqc-migrate-adversarial-assurance-review`  
**HEAD (review):** `c0cf57bd36b70a7bf338e84385116b367697266b`  
**Package:** `0.1.0`  
**Method:** Code inspection + disposable `/tmp` experiments (no production code changes at review time)  
**Experiment log:** `/tmp/pqc-adv-review-86sURw/adversarial-experiment-results.json` (ephemeral)  
**P0 remediation:** See [`p0-security-remediation.md`](./p0-security-remediation.md) — ADV-001/002/003 **closed in code**.

Severity uses the review skill scale. Confirmed findings require reproduction; theoretical items are marked Informational/Low with confidence noted.

---

## Confirmed findings

### ASSURE-ADV-001 — `runId` path traversal escapes assurance root

| Field | Value |
|-------|-------|
| **Status** | **REMEDIATED** (`paths.ts` / `containedStorePath`) |
| **Severity** | **High** |
| **Component** | `migration/assurance/store.ts` → `createAssuranceRunDir` |
| **Preconditions** | Attacker or caller can supply `runId` containing `..` path segments |
| **Scenario** | `createAssuranceRunDir({ root: fixture, runId: "../escape-run" })` |
| **Reproduction** | Experiment `TB-04-runId-path-traversal` |
| **Expected** | Reject unsafe `runId` / constrain store under `assuranceRoot(root)` |
| **Actual** | Created `storePath=/tmp/escape-run` **outside** the fixture root |
| **Impact** | Untrusted `runId` can redirect durable state (and `private/keyring.json`) to attacker-chosen directories relative to the assurance root |
| **Root cause** | `path.join(assuranceRoot(options?.root), runId)` with no sanitization |
| **Remediation** | Allow only `[a-zA-Z0-9_-]` / UUID; reject `.`, `..`, separators; `path.resolve` + assert prefix under root |
| **Regression test** | `runId` with `../` throws; store path stays under root |
| **Confidence** | High (reproduced) |

### ASSURE-ADV-002 — Self-consistent evidence+manifest forgery verifies without out-of-band pin

| Field | Value |
|-------|-------|
| **Status** | **REMEDIATED** (private HMAC `trust-receipt` required) |
| **Severity** | **High** |
| **Component** | `migration/assurance/verify.ts` → `verifyAssuranceStore` |
| **Preconditions** | Local write access to a store directory; caller omits `expectedContentSha256` / state pins |
| **Scenario** | Forge `evidence.json` claiming `status=completed` with valid `contentSha256`; rewrite `manifest.json` artifactHashes to match |
| **Reproduction** | Experiment `TB-02-self-consistent-forgery-without-pin` → `outcome=verification_true` |
| **Expected** | Authenticity against store writers requires signature or mandatory external pin |
| **Actual** | `verification_true` for forged “completed” migration that never ran |
| **Impact** | Misleading independent verification if operators treat unpinned verify as proof of real migration |
| **Root cause** | Integrity is self-hashed SHA-256 only; no signature; pins are optional |
| **Remediation** | (A) Require `expectedContentSha256` (or signed evidence) for authenticity claims; (B) Document FS-writer-trusted threat model explicitly in verifier API; (C) Prefer detached receipt stored outside the mutable store |
| **Regression test** | Forged store without pin must not be documentable as “authenticated”; with wrong pin → `verification_false` (already: `TB-03`) |
| **Confidence** | High (reproduced) |

### ASSURE-ADV-003 — Policy / algorithm fields rewritable under self-consistent rehash

| Field | Value |
|-------|-------|
| **Status** | **REMEDIATED** (`independentlyVerifyPolicy` + RSA ban) |
| **Severity** | **High** (same class as ADV-002) |
| **Component** | `verify.ts` (no live policy re-check) |
| **Preconditions** | Store write access; omit external pins |
| **Scenario** | Change `policy.negotiatedAlgorithm` to `RSA-OAEP-SHA256`, recompute digests + manifest hashes |
| **Reproduction** | Experiment `IV-04-policy-rewrite-self-consistent` → `verification_true`, `negotiated=RSA-OAEP-SHA256` |
| **Expected** | Verifier detects policy/downgrade contradiction vs default policy or pinned policy fingerprint |
| **Actual** | Accepted as `verification_true` |
| **Impact** | Evidence can claim a weaker negotiated algorithm while still “verifying” |
| **Root cause** | Verifier does not call `enforceNegotiation` / compare to `createDefaultPolicy()`; does not require pinned policy fingerprint |
| **Remediation** | Re-validate negotiation against default/pinned policy; bind `policy.fingerprint` to canonical policy snapshot; reject silent classical claims |
| **Regression test** | Policy rewrite to weaker alg → `verification_false` even if hashes self-consistent (when authenticity mode enabled) |
| **Confidence** | High (reproduced) |

---

## Medium findings

### ASSURE-ADV-004 — `skipLock` defeats operation isolation

| Field | Value |
|-------|-------|
| **Status** | **REMEDIATED** (requires `PQC_ASSURANCE_ALLOW_SKIP_LOCK=1`) |
| **Severity** | **Medium** |
| **Component** | `run.ts` `AssuranceRunOptions.skipLock` |
| **Reproduction** | `CN-05-skipLock-bypass` — migration completed while another holder owned `operation.lock` |
| **Impact** | Production misuse enables concurrent mutation |
| **Remediation** | Remove from public exports; gate behind `NODE_ENV=test` / internal symbol |
| **Confidence** | High |

### ASSURE-ADV-005 — Lock ownership is PID-liveness, not cryptographic

| Field | Value |
|-------|-------|
| **Severity** | **Medium** |
| **Component** | `lock.ts` `tryClearStaleLock` |
| **Reproduction** | `CN-03-lock-forgery-dead-pid` — write `operation.lock` with dead PID → acquire succeeds |
| **Impact** | Same-UID local attacker can steal lock after forging dead-PID file; cooperative multi-process only |
| **Remediation** | Document threat model; consider `flock(2)` / directory leases; refuse forged locks without matching fd ownership |
| **Confidence** | High |

### ASSURE-ADV-006 — Multi-file persistence is not one transaction

| Field | Value |
|-------|-------|
| **Status** | **MITIGATED** (`durable-commit.json` written last; verifier checks hashes) |
| **Severity** | **Medium** |
| **Component** | `store.ts` / `run.ts` persist ordering |
| **Evidence** | Code inspection `CC-06`; separate `atomicWrite` for checkpoint, evidence, manifest |
| **Impact** | Crash between files can leave checkpoint ahead of evidence metadata (usually recoverable via resume, but audit trail can lag) |
| **Remediation** | Single journal record or two-phase commit marker; document durability limits |
| **Confidence** | High |

### ASSURE-ADV-007 — Plaintext secrets in `private/keyring.json`

| Field | Value |
|-------|-------|
| **Severity** | **Medium** (defense-in-depth; evidence export remains clean) |
| **Component** | `writePrivateKeyring` |
| **Reproduction** | `TB-06-secrets-at-rest` — evidence clean; private contains PEM + `secretKeyB64` |
| **Impact** | Depends entirely on directory mode `0700` / file `0600` and host compromise model |
| **Remediation** | Optional seal via existing `sealKeyring`; document “secrets at rest = FS trust” |
| **Confidence** | High |

---

## Low / Informational

| ID | Severity | Title | Notes |
|----|----------|-------|-------|
| ASSURE-ADV-008 | Low | Verifier does not take `operation.lock` | TOCTOU vs concurrent writer (`CN-04`) |
| ASSURE-ADV-009 | Low | PID reuse can stick a lock | Live recycled PID blocks stale clear (`CN-06`) |
| ASSURE-ADV-010 | Informational | Symlinks followed for `storePath` | No rejection (`TB-05`) |
| ASSURE-ADV-011 | Informational | Process independence ≠ cryptographic independence | Hash-only unless pins (`IV-07`) |
| ASSURE-ADV-012 | Informational | Post-rollback checkpoint may retain hybrid ciphertext | Non-destructive by design; evidence clears hybrid claim (`CR-01`) |

---

## Explicit non-findings (challenged and held)

| Scenario | Result |
|----------|--------|
| Cross-op checkpoint swap (different keyrings) | Fail-closed (`TB-01`) |
| Forgery with wrong `expectedContentSha256` | Rejected (`TB-03`) |
| Stale checkpoint vs manifest hash | Rejected (`TB-07`) |
| Torn checkpoint resume | `CorruptCheckpointError` (`CC-02`) |
| Before-persist resume skip | Does not skip (`CC-03`) |
| Exclusive lock while held | Second worker `lockError` (`CN-01`) |
| Rollback crypto assertion | Pass (`CR-01`–`CR-03`) |
| Weaker fallback / provider outage | Fail-closed (`CR-04`, `CR-05`) |
| Tampered legacy blob rollback | Fail-closed (`CR-06`) |
| Tamper / stale / missing field verify | Rejected (`IV-02`, `IV-03`, `IV-05`) |
| Silent evidence regeneration | Not present (`IV-06`) |

---

## Counts

| Severity | Confirmed |
|----------|-----------|
| Critical | 0 |
| High | 3 (ADV-001, ADV-002, ADV-003) |
| Medium | 4 |
| Low | 2 |
| Informational | 3 |
