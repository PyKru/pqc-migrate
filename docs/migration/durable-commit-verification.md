# Durable Commit Verification

**Assessed commit:** `ab2494b` · **Package:** `0.1.0`  
**Implementation:** `migration/assurance/commit.ts` (+ persist ordering in `run.ts` / `store.ts`)  
**Independent review:** [`p0-independent-reverification.md`](./p0-independent-reverification.md)

---

## 1. Commit protocol

`durable-commit.json` is a **last-write marker** after checkpoint, evidence, and manifest are persisted.

```json
{
  "kind": "migration-assurance-durable-commit",
  "v": 1,
  "operationId": "...",
  "runId": "...",
  "at": "<ISO>",
  "stage": "...",
  "status": "...",
  "hashes": {
    "evidence.json": "<sha256 of file bytes>",
    "manifest.json": "<sha256>",
    "checkpoint.json": "<sha256 optional>"
  },
  "evidenceContentSha256": "<canonical evidence digest>"
}
```

Written via `atomicWrite` (temp + rename). Marker itself is **not** HMAC-authenticated; integrity is by binding to file hashes that the verifier recomputes.

---

## 2. Write ordering

Intended order for a durable persist:

1. Checkpoint (when present) — atomic write.
2. Evidence JSON — atomic write (+ trust receipt under `private/`).
3. Manifest — atomic write.
4. **`durable-commit.json` last** — hashes of the above files.

Verifier rule for terminal statuses (`completed`, etc.): missing or mismatched commit → `verification_false`.

---

## 3. Crash windows

| Window | Risk | Observed recovery |
|--------|------|-------------------|
| Before any write | No false complete | Empty/partial store; resume/start clean |
| During first file write | Torn single file | Atomic rename limits half-visible files; torn JSON may throw |
| After first file, before others | Lagging metadata | Resume from checkpoint; commit absent until complete |
| After all data, before commit | Incomplete commit | Verify rejects (missing commit) — **Pass** |
| During commit write | Torn marker | **Fail:** `JSON.parse` throws uncaught (ADV-P0-003) |
| After commit | Stable | Verify succeeds if hashes match |
| During recovery | Re-entry | Resume idempotent under lock (suite + experiment) |
| After recovery before final evidence | Intermediate crashed status | Commit rewritten on next durable persist |

**Guarantees claimed by this review:**

| Guarantee | Established? |
|-----------|--------------|
| Process-crash consistency (incomplete ≠ verified complete) | **Yes** for missing/stale commit |
| OS-crash / power-loss durability (`fsync` of dir) | **Not proven** |
| Full transactional atomicity across files | **No** — multi-file with final marker, not a single journal TX |

---

## 4. Recovery behavior

- Crash after a stage with `crashAfterStage` → status `crashed`; checkpoint retained.
- `resumeAssuranceRun` continues under exclusive lock; produces completed evidence + commit.
- Experiment `D-resume-without-commit-after-crash`: deleting commit after mid-flight crash still allowed resume to complete and write a fresh commit.
- Repeated resume after completion is fail-closed / no-op per runner rules (suite).

---

## 5. Corruption scenarios

| Scenario | Result |
|----------|--------|
| Missing commit on completed store | Verify reject |
| Stale commit vs mutated evidence | Hash mismatch reject |
| Truncated commit JSON | **Uncaught `SyntaxError`** — ADV-P0-003 Medium |
| Malformed but parsable wrong kind | Relies on hash/op checks; recommend schema guard |
| Marker hashes for missing file | `commit references missing …` |
| Complete data, missing marker | Treated as incomplete — correct |
| Valid marker, incomplete data | Hash/missing file reject |

---

## 6. Durability guarantees (honest bound)

1. **Process crash:** Incomplete multi-file persists are not accepted as verified complete when commit is missing or stale.
2. **Atomic single-file replace:** `atomicWrite` reduces torn visible content for individual artifacts; not a multi-file transaction.
3. **Power loss:** Not tested; rename durability depends on filesystem and whether parent directory is fsynced (not audited here).
4. **Commit authenticity:** A store writer can rewrite files + rewrite commit hashes consistently; authenticity still depends on Layer 2/3.

---

## 7. Remaining limitations

1. **ADV-P0-003:** Torn commit must fail closed without crashing the verifier process.
2. Commit marker is unsigned — consistency aid, not a trust receipt.
3. No directory `fsync` proof for power-loss claims.
4. Rollback and commit interaction rely on subsequent durable persist rewriting the marker; operators must verify post-rollback evidence status.

---

## 8. Pass criterion for this area

**Mostly met** for process-crash incomplete-commit detection. **Not met** for fail-closed parse of corrupt markers until ADV-P0-003 is fixed.
