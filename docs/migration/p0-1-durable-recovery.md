# P0.1 — Durable Commit Recovery Hardening

**Package:** `0.1.0`  
**Finding:** Torn / malformed `durable-commit.json` caused uncaught `SyntaxError`  
**Implementation:** `migration/assurance/commit.ts` (+ verifier integration)

---

## Original failure

Truncated marker:

```json
{"kind":"migration-assurance-durable-commit"
```

`JSON.parse` in `readDurableCommit` threw `SyntaxError` through `verifyAssuranceStore`, aborting verification instead of returning `verification_false`.

## Commit protocol (unchanged ordering)

1. Checkpoint (optional)  
2. Evidence (+ trust receipt)  
3. Manifest  
4. **`durable-commit.json` last** — file hashes of the above  

Written via hardened `atomicWrite`.

## Schema validation

`parseDurableCommit` enforces:

- Valid JSON (catch → `COMMIT_MALFORMED`)
- `kind === migration-assurance-durable-commit`
- `v === 1`
- Non-empty `operationId`, `runId`, `at`, `stage`, `status`
- `evidenceContentSha256` 64-hex
- `hashes.evidence.json` / `hashes.manifest.json` required; optional `checkpoint.json`
- No unexpected hash keys; no path traversal in keys

Never coerces malformed data into an empty success object.

## Recovery state machine (fail-closed)

| Condition | Code | Safe action |
|-----------|------|-------------|
| Missing marker | `COMMIT_MISSING` | Incomplete — verify false for terminal statuses |
| Empty / truncated / bad JSON | `COMMIT_MALFORMED` | Reject; do not advance |
| Bad schema / types | `COMMIT_SCHEMA` | Reject |
| Wrong operation/run | `COMMIT_MISMATCH` | Reject |
| Hash mismatch | `COMMIT_INTEGRITY` | Reject |
| Missing referenced file | `COMMIT_REF_MISSING` | Reject |
| Unreadable / symlink ref | `COMMIT_REF_CORRUPT` / `COMMIT_SYMLINK` | Reject |
| Symlinked marker | `COMMIT_SYMLINK` | Reject |

`verifyDurableCommit` **never throws `SyntaxError`**; returns `{ ok: false, code, detail }`.

Resume does **not** treat a marker as authorization to skip stages — stages come from evidence/checkpoint. Marker authorizes **verification** of a completed multi-file persist only.

## Crash windows

| Window | Behavior |
|--------|----------|
| Before marker | Verify sees missing commit → fail |
| During marker write | Torn JSON → `COMMIT_MALFORMED` |
| After marker | Hashes must match |
| Resume after mid-stage crash | Completes under lock; writes fresh commit |
| Repeated resume | Idempotent completed return |

## Invariants

- **A** No false commit — incomplete/invalid never `ok: true`
- **B** No silent stage advancement from marker alone
- **C** Malformed marker does not wipe checkpoint/evidence
- **D** Deterministic verify decision for same bytes
- **E** Idempotent resume after completion
- **F** Rollback still asserts legacy decryption crypto state

## Remaining limitations

- Process-crash consistency demonstrated; **power-loss / directory fsync** not newly proven.
- Marker is not HMAC-authenticated (store writer can rewrite files + marker consistently); authenticity remains Layers 2–3.
- Cross-platform parse behavior assumed UTF-8 JSON.
