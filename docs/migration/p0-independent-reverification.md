# PQC Migrate — Independent P0 Security Reverification

**Review ID:** `pqc-migrate-independent-p0-security-reverification`  
**Method:** Code inspection vs `c0cf57b` + disposable `/tmp` adversarial experiments. **No production code, dependency, API, default, or package version was modified.**  
**HEAD assessed:** `ab2494b875e5a9afa05c251b9c57907eff1ceae6`  
**Prior review HEAD:** `c0cf57bd36b70a7bf338e84385116b367697266b`  
**Package:** `0.1.0`  
**Date:** 2026-11-30

Companion deliverables:

- [`p0-adversarial-test-matrix.md`](./p0-adversarial-test-matrix.md)
- [`trust-receipt-security-model.md`](./trust-receipt-security-model.md)
- [`durable-commit-verification.md`](./durable-commit-verification.md)
- [`p0-remediation-closure-report.md`](./p0-remediation-closure-report.md)
- [`next-assurance-milestone.md`](./next-assurance-milestone.md)

---

## 1. Repository baseline

| Item | Value |
|------|-------|
| Branch | `main` (clean for assurance sources; unrelated evidence artifacts dirty elsewhere) |
| Commit | `ab2494b875e5a9afa05c251b9c57907eff1ceae6` |
| Package version | `0.1.0` |
| Node.js | `v22.23.4` |
| npm | `10.9.9` |
| OS | Linux 6.12.113+ x86_64 |
| Filesystem | `ext4` on `/dev/vdc` |
| Diff vs prior review | `328cabf` (adversarial docs) → `ab2494b` (P0 remediations) |

### Relevant modules

`migration/assurance/{paths,trust,commit,verify,run,store,lock,crypto-state,evidence,index}.ts`

### Test scripts used

| Command | Exit | Tests |
|---------|------|-------|
| `npm run test:assurance` | 0 | 12 passed |
| `npm run test:assurance:adversarial` | 0 | 18 passed |
| `npm run test:assurance:p0` | 0 | 7 passed |
| `npm test` | 0 | **224 passed** (40 files) |

Reported baseline of 224 green tests **reproduced**. No discrepancy.

---

## 2. Five-area assessment

| Area | Verdict | Highest finding |
|------|---------|-----------------|
| Path containment and trust boundaries | **Fail (new High)** | Symlink escape via pre-placed `runId` / `storePath` (ADV-P0-001) |
| HMAC trust receipts | **Pass under store-local model** | Residual Medium: same-UID writer can replace `trust.key` + resign |
| Independent policy verification | **Pass** | Unauthorized RSA / classical rewrites reject |
| Durable commit and recovery | **Mostly pass** | Medium: torn `durable-commit.json` throws uncaught `SyntaxError` |
| Locking and `skipLock` | **Pass with documented bounds** | Advisory PID lock; `skipLock` gated by env |

---

## 3. P0 closure matrix (prior High findings)

| Previous High finding | Negative test reproduced | New implementation result | Verdict |
|---|---|---|---|
| Path traversal (`../` runId) | `createAssuranceRunDir({ runId: "../escape-run" })` | `AssurancePathError`; SAFE_RUN_ID + `containedStorePath` | **Closed for string traversal**; **symlink residual open** |
| Unsigned evidence forgery | Forge evidence+manifest without receipt | `evidence authenticity failed: trust.key missing` / MAC mismatch | **Closed** under store-local HMAC model |
| Policy-to-RSA rewrite | Rewrite negotiated → `RSA-OAEP-SHA256`, rehash, even re-HMAC | Independent policy reject / binding fail | **Closed** |

---

## 4. New findings from this review

### ADV-P0-001 — Symlink escape defeats path containment (High)

| Field | Value |
|-------|-------|
| Severity | **High** |
| Component | `paths.ts` `containedStorePath` / `createAssuranceRunDir` |
| Reproduction | Pre-create `root/legitid` as symlink to `/tmp/evil`; call `createAssuranceRunDir({ root, runId: "legitid" })` → `private/` appears under `/tmp/evil` |
| Also | Passing `storePath` that is itself a symlink writes into the link target (`A-storePath-symlink-arg`) |
| Root cause | Containment uses `path.resolve` string prefix only; comment claims symlink rejection but **no `lstat`/`realpath` enforcement exists** |
| Impact | Malicious or confused-deputy placement of a safe-looking slug redirects private keyring + trust key outside the intended assurance root |
| Relation | Elevates prior Informational ADV-010; shows ADV-001 remediation incomplete for filesystem substitution |
| Proposed remediation | `lstat` store path / parents; reject symlinks; or `realpath` and re-check prefix under resolved root before mkdir/write |
| Regression | Symlink-preplaced runId must throw `AssurancePathError` |

### ADV-P0-002 — Trust-key substitution is accepted as new anchor (Medium / accepted limitation)

| Field | Value |
|-------|-------|
| Severity | **Medium** (documented threat-model limit; not a regression of ADV-002) |
| Reproduction | Replace `private/trust.key`, call `writeTrustReceipt`, verify → `verification_true` |
| Also | Cross-store key copy + resign succeeds; trust-key symlink + resign succeeds |
| Impact | An attacker with write access to `private/` can forge authentic-looking receipts for **policy-allowed** algorithms |
| Mitigation that still holds | Layer 3 rejects unauthorized RSA/classical even after key+receipt replacement |
| See | [`trust-receipt-security-model.md`](./trust-receipt-security-model.md) |

### ADV-P0-003 — Torn durable-commit JSON crashes verifier (Medium)

| Field | Value |
|-------|-------|
| Severity | **Medium** |
| Component | `commit.ts` `readDurableCommit` → uncaught `JSON.parse` |
| Reproduction | Truncate `durable-commit.json`; `verifyAssuranceStore` throws `SyntaxError` instead of `ok: false` |
| Impact | Fail-open process abort (DoS / operator confusion); not cryptographic bypass observed |
| Remediation | Catch parse errors; return `{ ok: false, detail: "…corrupt…" }` |

---

## 5. Previous findings status (summary)

| ID | Prior severity | Status after independent reverify |
|----|----------------|-----------------------------------|
| ADV-001 | High | **Partially remediated** — string traversal closed; symlink escape remains (ADV-P0-001) |
| ADV-002 | High | **Closed and independently verified** (under store-local private/ model) |
| ADV-003 | High | **Closed and independently verified** |
| ADV-004 skipLock | Medium | **Closed and independently verified** (env gate) |
| ADV-005 PID lock | Medium | **Accepted limitation** — still advisory PID liveness |
| ADV-006 multi-file | Medium | **Partially remediated** — durable-commit helps; torn marker throws (ADV-P0-003) |
| ADV-007 secrets at rest | Medium | **Still open / accepted** — keyring plaintext under `0700` |
| ADV-008–012 | Low/Info | See closure report; ADV-010 **superseded** by ADV-P0-001 High |

Full detail: [`p0-remediation-closure-report.md`](./p0-remediation-closure-report.md).

---

## 6. Central trust question

**Who controls the HMAC trust key, and what prevents an attacker with write access to the migration store from replacing both the receipt and its key?**

Answer: **Nothing in the current design.** The key is generated and stored under `store/private/trust.key` (mode `0600`). A same-UID process that can write `private/` can replace the key and re-sign. HMAC therefore proves integrity against **unprivileged processes that cannot write `private/`**, not against **store writers**. Layer 3 (live policy) still blocks unauthorized classical downgrades even after full private compromise of the authenticity layer.

This matches the remediation author’s three-layer model and is an **accepted architectural limitation** for local assurance—not production cryptographic attestation.

---

## 7. Final recommendation

### **Ready after specified remediation**

**Rationale:**

- The three prior High findings were challenged with negative tests. ADV-002 and ADV-003 are independently closed. ADV-001’s string-traversal case is closed, but symlink escape is a **new unresolved High** (ADV-P0-001).
- No Critical findings.
- Trust-key co-location is explicitly bounded (not claimed as external authenticity).
- Suites: 224/224 green at `ab2494b`.

**Specified remediations before next assurance milestone / Competitive Benchmark v4:**

1. **Must:** Reject symlink-escaped store paths (`realpath`/`lstat` containment) + regression tests.
2. **Must:** Fail-closed parse of `durable-commit.json` (no uncaught `SyntaxError`).
3. **Should:** Keep documenting that HMAC authenticity ≠ defense against same-UID `private/` writers; optional external trust-key path for stronger models.

Do **not** equate this review with production readiness or certification. Historical gate: do **not** begin Competitive Benchmark v4 promoting authenticity as a differentiator until ADV-P0-001 is closed and independently retested. **Later update:** ASSURE-P01-IR closed ADV-P0-001 with **PASS_WITH_LIMITATIONS** — see [`p0-1-independent-reverification-disposition.md`](./p0-1-independent-reverification-disposition.md) and [`next-assurance-milestone.md`](./next-assurance-milestone.md); Bench v4 remains not started and still needs Coordinator re-cut.
