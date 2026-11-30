# Migration assurance threat model

**Scope:** `migration/assurance/*` durable migration runs (v0.1.0)  
**Related:** [`production-grade-assurance.md`](./production-grade-assurance.md), [`adversarial-findings.md`](./adversarial-findings.md)

## Assets

| Asset | Sensitivity |
|-------|-------------|
| `private/keyring.json` | **Secret** — RSA PEM + KEM/sign secret keys |
| Checkpoint legacy/hybrid ciphertext | Confidentiality of wrapped content; integrity of recovery path |
| `evidence.json` / `manifest.json` | Integrity / authenticity of audit claims |
| Operation / run identifiers | Binding; collision / confusion resistance |
| Migration plaintext (in memory / recovered) | Confidential |

## Actors

| Actor | Capabilities |
|-------|----------------|
| **Honest operator** | Runs CLI/tests; controls fixture dirs |
| **Same-UID local process** | Read/write store paths the operator can write; forge locks; path tricks |
| **Remote network attacker** | No direct FS access unless app exposes stores |
| **Compromised provider plugin** | Out of scope for this module’s injected outage flags; noble default assumed correct |
| **Auditor / verifier caller** | Supplies `expectedOperationId` and optional pins |

## Trust boundaries

```
[ Operator / host OS ]
        |
        |  FS permissions (0700/0600)
        v
[ assurance store directory ]  <--- untrusted if attacker has write
   |-- private/keyring.json     TRUSTED SECRET STORE (FS-backed)
   |-- checkpoint.json          INTEGRITY via manifest hash (if unchecked, mutable)
   |-- evidence.json            SELF-HASHED (optional external pin)
   |-- manifest.json            SELF-CONSISTENT with evidence
   |-- operation.lock           ADVISORY (O_EXCL + PID liveness)
        |
        v
[ runAssuranceMigration / resume / rollback ]  trusted code in-process
        |
        v
[ verifyAssuranceStore ]  separate code path, disk-only; NOT a signature verifier
```

## Attack surfaces

1. Store path / `runId` construction (`createAssuranceRunDir`)
2. Checkpoint replace / truncate / stale swap
3. Evidence + manifest rewrite (self-consistent)
4. Lock file forge / stale clear
5. `skipLock` API misuse
6. Symlink redirection of store path
7. Concurrent verify vs write
8. Crash between multi-file persists

## Security assumptions (explicit)

1. **Filesystem writers are largely trusted** unless external pins or signatures are used — self-hashed evidence cannot authenticate against a writer who controls the store.
2. **Local process isolation** is cooperative; PID-based locks are not secure against hostile same-UID peers.
3. **`rename` + `fsync` on ext4** provides process-crash atomicity for *single files*; not power-loss proof on all media; not multi-file transactions.
4. **Clock** for `maxAgeMs` is caller-supplied / local wall clock — not anti-replay against clock skew alone.
5. **Provider correctness** for noble ML-KEM/ML-DSA is assumed; outage injection tests policy fail-closed, not provider crypto bugs.
6. **No distributed / multi-node locking.**

## Threat scenarios → controls

| Threat | Control today | Residual |
|--------|---------------|----------|
| Cross-op checkpoint under foreign keyring | Decrypt fail-closed | Same-keyring shared stores not a product mode |
| Torn checkpoint | `CorruptCheckpointError` | Operator must repair/re-init |
| Concurrent workers same store | `operation.lock` O_EXCL | Forgeable; `skipLock` bypass |
| Tamper evidence without rehash | Canonical digest + raw manifest hash | — |
| Full store forgery | Optional `expectedContentSha256` | **Default verify accepts self-consistent forgery** |
| Weaker classical fallback | `enforceNegotiation` / outage errors | — |
| Secret export in evidence | `assertNoSecretLeak` | Secrets remain in `private/` |
| Path traversal `runId` | **None** | **ADV-001** |

## Residual risks (post-review)

- Unsigned evidence authenticity without pins (ADV-002/003).
- Path traversal in `runId` (ADV-001).
- Plaintext key material at rest (ADV-007).
- Advisory locking vs hostile local peers (ADV-004/005).
- Power-loss and multi-file atomicity limits (ADV-006).

**Do not claim:** third-party certification, FIPS 140-3, or security against full trusted-runtime compromise.
