---
cursor:
  subagentId: "bc-1b1363e1-ebb0-5499-9cd0-041a2634ae52"
---

# CRI-SEC-REVIEW-02 — Adversarial filesystem hardening notes

| Field | Value |
|---|---|
| Tip | `90a5ba1f3428745d727873a8da2bba3fcc1d6e73` (+ Stage 1 honesty comments / CI hygiene) |
| Subjects | `cri/store.ts`, `cri/scale-validation.ts`, `capabilities/discovery/safe-fs.ts`, `migration/assurance/paths.ts` |
| Host probe | Linux — `fs.constants.O_NOFOLLOW=131072`, `O_EXCL` exclusive create + `0o600` observed |

## Claim discipline

- **Do not** claim Windows (or any untested platform) has equivalent `O_NOFOLLOW` semantics.
- `mode` arguments on **`O_RDONLY`** opens satisfy CodeQL `js/insecure-temporary-file` when paths are tmpdir-tainted; they do **not** change permissions of existing files.
- CI-green / CodeQL job success ≠ alert clearance (see [`alert-register.md`](./alert-register.md)).

## Per-module review

### `cri/store.ts`

| Control | Present? | Notes |
|---|---|---|
| Exclusive temp create | **Yes** | `O_WRONLY\|O_CREAT\|O_EXCL\|O_NOFOLLOW` + `0o600` via `exclusiveWriteFile` |
| Atomic replace | **Yes** | write temp → `renameSync` |
| Artifact path escape | **Yes** | `artifactAbs` prefix check under `artifacts/` |
| `O_NOFOLLOW` always | **No** | Falls back to `0` when constant absent — Stage 1 comment documents Linux/macOS reliance; **O_EXCL + mode remain** |
| Store **read** TOCTOU | Residual | `loadOrEmpty` / `readArtifact` use `existsSync` + `readFileSync` (no no-follow fd). Symlink swap on read is a residual lab risk, not claimed closed |

**Adversarial:** Pre-created symlink at temp path → exclusive create fails (EEXIST/ELOOP depending on flags/order). Random UUID temp suffix reduces predictable `/tmp` clobber. No claim that rename is race-free against a privileged attacker replacing the destination directory.

### `cri/scale-validation.ts`

| Control | Present? | Notes |
|---|---|---|
| Unpredictable workRoot | **Yes** | default `mkdtempSync(path.join(tmpdir(), "cri-scale-"))` |
| Fixture exclusive + mode | **Yes** | `writeFileSync(..., { flag:"wx", mode:0o600 })` |
| Private dir mode | **Yes** | `mkdirSync(..., { mode:0o700 })` |
| `O_NOFOLLOW` on fixtures | **No** | Explicit non-claim (Stage 1 comment). Fixtures live under mkdtemp / `.cri-store` |
| Auth / non-claims | Preserved | `requireReconcileOperator`; `productionScaleClaim: null`; not BENCH-03 |

**Adversarial:** `wx` refuses overwrite of an existing path (including a pre-planted symlink → EEXIST). That is weaker than open+`O_NOFOLLOW` on platforms where EEXIST is the only signal. Acceptable for lab scale fixtures; do not advertise as assurance-grade containment.

### `capabilities/discovery/safe-fs.ts`

| Control | Present? | Notes |
|---|---|---|
| Leaf no-follow read | **Yes** (when supported) | `O_RDONLY\|O_NOFOLLOW`; `ELOOP` → `SYMLINK_REFUSED` |
| Regular-file check | **Yes** | `fstatSync` + `isFile()` on opened fd |
| `maxBytes` | **Yes** | Enforced via fd size |
| Mode `0o600` on read open | CodeQL hygiene | Ignored for existing-file `O_RDONLY` |
| Dir walk | `lstat` only | `lstatNoThrow` — callers must not follow links |

**Adversarial:** When `O_NOFOLLOW===0`, symlink refusal depends on platform behavior — **not** claimed for Windows. Compatibility re-export at `discovery/safe-fs.ts` must stay a thin re-export (leaf SoT here).

### `migration/assurance/paths.ts`

| Control | Present? | Notes |
|---|---|---|
| Safe `runId` | **Yes** | Rejects `..`, separators, NUL; slug regex |
| Lexical containment | **Yes** | `containedStorePath` / artifact helpers |
| Symlink walk | **Yes** | `lstat` every component |
| Dir open no-follow | **Yes** (when supported) | `O_NOFOLLOW\|O_DIRECTORY`; re-open after mkdir |
| Exclusive create flags helper | **Yes** | `openCreateNoFollowFlags()` → `O_EXCL\|O_NOFOLLOW` |
| Platform honesty | **Yes** | Module header: Linux/macOS reliance; Windows limitation documented |
| Unsupported no-follow | Soft | `openDirectoryNoFollowFd` may return `-1` when `O_NOFOLLOW===0` after lstat — residual TOCTOU on those platforms, **documented** |

**Adversarial probes covered by existing suite:** `tests/integration/migration-assurance-p0-1-containment.test.ts` (symlink escape, nested checkpoint symlink, trust-key symlink) — **pass** on this Stage (included in 37 targeted tests).

## Linux host spot-check (IW)

```text
O_NOFOLLOW present; exclusive create with mode 0o600 → mode 0o600 on disk
open(symlink, O_CREAT|O_EXCL|O_NOFOLLOW) → fails (EEXIST observed when link exists)
```

## Residual limitations (honest)

1. Dashboard confirmation of alerts #43–#56 still **PENDING_AUTH**.
2. `O_NOFOLLOW` not portable; only Linux exercised here; paths.ts already states Windows limitation.
3. `cri/store.ts` read path and scale fixture writes are not assurance-grade no-follow stacks.
4. CodeQL `mode` on read-only opens is analyzer satisfaction, not a DAC hardening claim.
5. Holds (CRI-00 / Phase3·BENCH NOT_AUTHORIZED / no prod crypto) unchanged by this review.

## Stage 1 code deltas related to hardening honesty

- Comments only in `cri/store.ts`, `capabilities/discovery/safe-fs.ts`, `cri/scale-validation.ts` clarifying platform / non-claims.
- No weakening of tests; containment + safe-fs extract suites still pass.
