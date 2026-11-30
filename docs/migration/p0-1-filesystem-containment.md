# P0.1 — Filesystem Containment Hardening

**Package:** `0.1.0`  
**Finding:** ADV-P0-001 (High) — symlink escape  
**Implementation:** `migration/assurance/paths.ts`, `store.ts`, `run.ts`, `lock.ts`, `trust.ts`, `verify.ts`

---

## Original vulnerability

Independent P0 reverification (`2e72f96`) showed:

1. Pre-placed symlink at `root/<safeRunId>` → `createAssuranceRunDir` wrote `private/` into the external target.
2. Symlink supplied as `storePath` → migration wrote evidence/commit into the link target.

String `runId` traversal was already rejected; containment used `path.resolve` prefix checks only — **no `lstat` / `O_NOFOLLOW`**.

## Root cause

Validated lexical paths were passed to `mkdirSync` / `openSync` / `readFileSync`, which **follow** symlinks. A comment in `containedStorePath` claimed symlink rejection but performed none.

## Fix

| Mechanism | Behavior |
|-----------|----------|
| `assertNoSymlinkComponents` | `lstat` every path prefix; refuse symlinks |
| `prepareContainedStoreDir` | Create leaf with `mkdir`; immediately `open(O_NOFOLLOW\|O_DIRECTORY)` |
| `assertSafeStorePath` | Caller-supplied stores must be real directories (no symlink components) |
| `assertStoreBoundary` | Re-validate store + `private/` before mutations (resume/rollback/persist) |
| `containedArtifactPath` | Relative artifacts only; reject traversal and symlink leaves |
| `atomicWrite` | Temp via `O_EXCL\|O_NOFOLLOW`; **re-check parent + refuse symlink destination immediately before rename** |
| `readFileNoFollow` | Open with `O_RDONLY\|O_NOFOLLOW` |
| Lock create | `O_EXCL\|O_NOFOLLOW` |

**Not** a one-shot `realpath()` then write on the original path: identity is re-checked at open/rename boundaries so symlink replacement between validation and use fails closed.

## Canonical path strategy

1. Lexical safe `runId` + `containedStorePath` under resolved root.
2. No-follow directory open of the operation leaf.
3. Optional `realpathSync.native` confirmation that the real store remains under the real root (after rejecting intermediate links).
4. Per-mutation `assertStoreBoundary`.

## Symlink handling

| Location | Policy |
|----------|--------|
| Operation directory | Reject if symlink |
| `storePath` argument | Reject if symlink / symlink parent |
| `private/`, checkpoint, evidence, manifest, trust key/receipt, commit, lock, temps | Reject symlink leaf (write/read) |
| Destination of `atomicWrite` | Refuse replace-through-symlink |

## TOCTOU protections

- Re-`lstat` / `O_NOFOLLOW` open after create.
- Re-assert parent directory immediately before `rename` in `atomicWrite`.
- Resume/rollback call `assertSafeStorePath` + `assertStoreBoundary` inside the lock.

Remaining race: a privileged attacker replacing an entire mount between two syscalls cannot be fully eliminated in user space; documented as a platform limitation.

## Platform assumptions

- Developed/tested on **Linux x86_64, ext4**, Node `v22.23.4`.
- Relies on `O_NOFOLLOW` / `O_DIRECTORY` (Linux/macOS). Windows no-follow semantics are **not** claimed.
- Does not claim NFS/distributed FS semantics.

## Remaining limitations

- Same-UID writer who controls a **real** store directory can still mutate contents (HMAC trust-key boundary unchanged).
- Advisory PID locks unchanged.
- Power-loss durability not proven by these changes.

## Regression tests

`tests/integration/migration-assurance-p0-1-containment.test.ts`  
`npm run test:assurance:p0-1`

Each negative symlink test asserts **error thrown** and **external target unmodified**.
