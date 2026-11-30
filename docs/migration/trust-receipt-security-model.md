# Trust Receipt Security Model

**Assessed commit:** `ab2494b` · **Package:** `0.1.0`  
**Implementation:** `migration/assurance/trust.ts`  
**Independent review:** [`p0-independent-reverification.md`](./p0-independent-reverification.md)

---

## 1. Purpose

Trust receipts provide **Layer 2 — evidence authenticity** in the three-layer assurance model:

1. **Execution integrity** — runner performs migration stages and writes checkpoint/evidence.
2. **Evidence authenticity** — HMAC-SHA256 receipt under `private/` binds critical evidence fields to a store-local key.
3. **Independent policy verification** — verifier re-evaluates negotiation against live policy (rejects unauthorized classical/RSA).

A valid HMAC proves possession of the trust key at signing time. It does **not** by itself prove an authorized migration against an attacker who can write `private/`.

---

## 2. Trust-key lifecycle

| Phase | Behavior |
|-------|----------|
| Generation | `ensureTrustKey`: if missing or decoded length &lt; 32, generate 32 random bytes; persist as base64 with mode `0600` |
| Readback | Decode base64 → `Buffer` (remediation vs earlier bug that treated base64 text as raw key bytes) |
| Storage | `store/private/trust.key` |
| Rotation | No formal rotation API; replacing the file creates a new anchor; prior receipts verify only under the old key |
| Deletion | Verify fails closed (`trust.key missing`) |
| Export | Key is never written into public evidence/manifest |

---

## 3. Trust anchor

**Anchor type:** Store-local symmetric HMAC key.

**Who controls it:** The OS principal that can create/write `store/private/`.

| Attacker | Protected? |
|----------|------------|
| Unprivileged process without write to `private/` | **Yes** — cannot forge MAC |
| Another process with store write (incl. `private/`) | **No** — can replace key + resign |
| Same OS UID as the migration operator | **No** — same as above |
| Privileged filesystem modification | **No** |
| Full host compromise | **No** |

**External / HSM / OS keystore:** Not used. Recommended for stronger models; out of scope for this local-assurance slice.

---

## 4. Receipt format

```json
{
  "kind": "migration-assurance-trust-receipt",
  "v": 1,
  "operationId": "...",
  "runId": "...",
  "evidenceContentSha256": "...",
  "policyFingerprint": "...",
  "requestedAlgorithm": "...",
  "negotiatedAlgorithm": "...",
  "providerId": "...",
  "keyringPublicFingerprint": "...",
  "checkpointId": "...|null",
  "status": "completed|crashed|...",
  "mac": "<hmac-sha256-hex>"
}
```

**MAC input (canonical binding string):**

```
operationId|runId|evidenceContentSha256|policyFingerprint|requestedAlgorithm|negotiatedAlgorithm|providerId|keyringPublicFingerprint|checkpointId|status
```

Algorithm: HMAC-SHA256; compare with `timingSafeEqual` on hex buffers.

---

## 5. Authenticated vs unbound fields

| Field class | Bound? |
|-------------|--------|
| Operation ID / run ID | Yes |
| Evidence content digest | Yes (indirectly authenticates full evidence JSON that produced the digest) |
| Policy fingerprint + requested/negotiated algorithms | Yes |
| Provider ID + keyring public fingerprint | Yes |
| Checkpoint ID + status | Yes |
| Timestamps (`createdAt`/`updatedAt`) | No (covered only if changing them changes contentSha256 — which they do when evidence is re-digested; receipt must be rewritten) |
| schemaVersion / packageVersion | Via contentSha256 only |
| Provider version / parameter set beyond alg string | Via contentSha256 / provider object only |
| Result text / stage string | Via contentSha256 only |
| Durable-commit hashes | Separate Layer-1/commit check |

---

## 6. Replay protection

Replay is defeated by binding `operationId`, `runId`, `evidenceContentSha256`, and `status`:

- Cross-operation receipt copy → content/operation mismatch.
- Stale receipt after resume → contentSha256 mismatch.
- Same receipt after rollback that changes status/content → mismatch.

There is **no** separate nonce/counter beyond content binding. That is sufficient for the store-local model.

---

## 7. Key replacement assumptions

Independent experiments confirmed:

1. Replacing `trust.key` and calling `writeTrustReceipt` → verification succeeds (silent new anchor).
2. Cross-store key copy + resign → succeeds.
3. Symlink of `trust.key` to alternate material + resign → succeeds.
4. Replacing key + forging **RSA** evidence → **still fails** Layer 3 policy.

**Assumption operators must accept:** Authenticity claims without an external pin or external key path are relative to “whoever last wrote `private/trust.key`.”

---

## 8. Verification trust boundaries

`verifyAssuranceStore` requires (among other checks):

1. Manifest ↔ evidence binding.
2. Trust receipt present and MAC valid under current `trust.key`.
3. Receipt fields match evidence.
4. Live `independentlyVerifyPolicy` (Layer 3).
5. Keyring public fingerprint match.
6. Checkpoint digests where required.
7. `durable-commit.json` hash consistency for terminal statuses.

Optional external pins (`expectedContentSha256`, etc.) strengthen Layer 2 against store writers when supplied by the operator.

---

## 9. Residual risks

1. **Co-located key + receipt** — store writer authenticity gap (ADV-P0-002).
2. **No key permission re-check on verify** — world-readable key still verifies.
3. **No symlink rejection for trust.key** — alternate material can be linked in.
4. **Unauthenticated fields** listed above — rely on content digest coverage.
5. Symlink store-path escape (ADV-P0-001) can place the trust key outside the intended root.

---

## 10. Design guidance (do not implement in this review)

For production-oriented authenticity:

- Store HMAC key outside the mutable operation directory (or use OS/KMS-backed MAC).
- Or require operator-held `expectedContentSha256` / detached signed receipts for authenticity claims.
- Reject symlinks for trust-key and store paths.
- Treat store-local HMAC as integrity against accidental/unprivileged mutation, not as anti-forgery against administrators of the same directory tree.
