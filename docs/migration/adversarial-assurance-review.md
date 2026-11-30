# Independent adversarial assurance review

**Skill:** `pqc-migrate-adversarial-assurance-review`  
**Date (UTC):** 2026-11-30  
**Reviewer mode:** Independent challenge of `migration/assurance/*` — **no production code, dependency, API, crypto-default, or version changes**

---

## 1. Scope and methodology

### In scope

Five areas: trust boundaries; crash consistency; concurrency; cryptographic rollback; independent verifier.

### Method

1. Record repository baseline.  
2. Reproduce existing assurance suites.  
3. Inspect implementation (`store`, `lock`, `run`, `verify`, `crypto-state`, crash worker).  
4. Execute additional adversarial experiments in disposable `/tmp` fixtures.  
5. Classify confirmed vs theoretical; write five deliverables.

### Out of scope

Feature implementation, silent remediations, certification claims, production readiness declaration.

---

## 2. Repository baseline

| Item | Value |
|------|-------|
| Branch | `main` |
| HEAD | `c0cf57bd36b70a7bf338e84385116b367697266b` |
| Working tree | Clean at review start |
| Package version | `0.1.0` |
| Node | `v22.23.4` |
| npm | `10.9.9` |
| OS / FS | Linux 6.12.113+ x86_64 glibc 2.39 · **ext4** (`/dev/vdc`, `rw,relatime`) |
| Module | `migration/assurance/*` (9 files) |
| Docs consulted | `production-grade-assurance.md`, contracts/disclaimer refs |

---

## 3. Test reproduction

| Command | Exit | Result |
|---------|------|--------|
| `npm run test:assurance` | 0 | **12/12** passed |
| `npm run test:assurance:adversarial` | 0 | **18/18** passed |
| `npm test` | 0 | **217/217** passed |

**Interpretation:** Existing suites remain green. They establish tested properties under *their* scenarios; they do **not** exhaust the adversarial skill matrix. Extra experiments: **22 pass / 3 fail / 7 info**.

---

## 4. Five-area assessment

| Review area | Verdict | Highest finding |
|-------------|---------|-----------------|
| Trust boundaries | **Partial** | **High** ADV-001 path traversal; **High** ADV-002 unsigned forgery |
| Crash consistency | **Partial** | **Medium** ADV-006 multi-file non-TX; process-crash windows largely **Pass** |
| Concurrency | **Partial** | **Medium** ADV-004/005 lock advisory / `skipLock` |
| Cryptographic rollback | **Pass** | Informational ADV-012 (hybrid ciphertext retained non-destructively) |
| Independent verifier | **Partial** | **High** ADV-003 policy rewrite under self-hash |

### Area notes

**Trust.** Cross-keyring checkpoint swap fail-closed; evidence exports stay secret-free; stale checkpoint vs manifest rejected. Critical gaps: unsanitized `runId` escapes root; self-consistent store rewrites verify without pins.

**Crash.** before/during/after persist windows and interrupted recovery behaved as designed on ext4 process-kill semantics. Not equated to power loss. Checkpoint/evidence/manifest are separate atomic files.

**Concurrency.** O_EXCL lock blocks a second worker while held. Ownership is PID-liveness (forgeable by same-UID writers). `skipLock` bypasses isolation. Verifier does not lock.

**Crypto rollback.** `assertRolledBackCryptoState` confirms legacy decrypt, phase, digests; weaker fallback and provider outage fail closed; resume-after-rollback stays rolled-back.

**Verifier.** Separate read-only path; recomputes canonical digest and raw hashes; rejects tamper/stale/mismatch when hashes disagree. Independence is **process/disk**, not **cryptographic authenticity**, unless the caller supplies out-of-band pins. Does not re-run policy negotiation.

---

## 5. Confirmed findings (summary)

| Severity | Count | IDs |
|----------|-------|-----|
| Critical | 0 | — |
| High | 3 | ADV-001, ADV-002, ADV-003 |
| Medium | 4 | ADV-004–007 |
| Low | 2 | ADV-008–009 |
| Informational | 3 | ADV-010–012 |

Full register: [`adversarial-findings.md`](./adversarial-findings.md).

---

## 6. Unverified / not-tested risks

- Hardware power loss / disk-full ENOSPC mid-rename.  
- Timed resume∥rollback race harness (lock serializes but not dual-spawn stressed).  
- Resume with swapped provider identity mid-flight.  
- Hostile NFS rename semantics.  
- Compromised cryptographic provider implementation bugs.

---

## 7. Security assumptions

See [`assurance-threat-model.md`](./assurance-threat-model.md). Headline assumption: **a writer who can mutate the entire store can forge self-consistent unsigned evidence** unless verification uses external pins/signatures.

---

## 8. Final assessment (required questions)

1. **Can the store be manipulated to produce misleading migration state?**  
   **Yes, under local write access without pins** (ADV-002/003). Cross-op crypto swap with different keyrings **no**. Path traversal can place stores outside intended roots (**ADV-001**).

2. **Does crash recovery preserve valid state across tested persistence boundaries?**  
   **Yes for tested process-crash windows** on local ext4 (before/during/after persist, interrupted resume). **Partial** for multi-file atomicity and untested power-loss.

3. **Can concurrent workers create inconsistent migration state?**  
   **Blocked while lock held** for normal API. **Yes if `skipLock` or lock forgery** by same-UID peer (ADV-004/005). Not a distributed lock.

4. **Does rollback restore the actual intended cryptographic state?**  
   **Yes for tested paths** — legacy RSA-OAEP+AES-GCM unwrap + digest/phase checks pass; hybrid claim cleared in evidence. Checkpoint may still retain hybrid ciphertext (non-destructive).

5. **Can the independent verifier reject substituted, stale, incomplete, and tampered evidence without trusting the original runner?**  
   **Yes when hashes break or pins are supplied.** **No by default against a full self-consistent rewrite** of evidence+manifest (ADV-002/003). Verifier does not trust runner memory and does not regenerate evidence.

---

## 9. Release recommendation

**Ready after specified remediation.**

Ship/fix before treating assurance as “authenticity-grade”:

1. **P0:** Sanitize `runId` / contain store paths (ADV-001).  
2. **P0:** Authenticity posture — require pins or signatures for verify claims; reject weaker negotiated algorithms on verify (ADV-002/003).  

Then proceed to competitive benchmark **v4** with honest residual-risk language.

This successful challenge of the subsystem is **not** production readiness and **not** third-party certification.

---

## 10. Deliverable index

| Doc | Path |
|-----|------|
| This executive review | `docs/migration/adversarial-assurance-review.md` |
| Findings register | `docs/migration/adversarial-findings.md` |
| Test matrix | `docs/migration/adversarial-test-matrix.md` |
| Threat model | `docs/migration/assurance-threat-model.md` |
| Remediation roadmap | `docs/migration/assurance-remediation-roadmap.md` |
