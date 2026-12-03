# CRI-DISCOVERY-APACHE-TLS-01 — Configuration resolution

## Goal

Resolve a **bounded** Apache `Include` / `IncludeOptional` graph so SSL directives in split configs (e.g. `httpd.conf` → `conf.d/ssl.conf`) are inventoried — without shell/env unbounded path evaluation.

## Include directives recognized

| Directive | Required file? | Behavior on missing |
|---|---|---|
| `Include` | Yes (within budget) | `partial` `INCLUDE_MISSING` if path resolves in-scope but file absent |
| `IncludeOptional` | No | Missing file → skip quietly (Apache semantics); still refuse out-of-scope / shell paths |

Globs (`*.conf`) are expanded **only** via scoped directory listing of matching regular files (no symlink follow). Cap matches per Include line.

## Path refusal (hard)

Refuse to open / expand an Include target when **any** of:

1. Contains shell/env markers: `` ` ``, `$(`, `${`, `$` env-style  
2. Uses process substitution or pipe characters atypical of Apache path includes  
3. Resolves outside `filesystemRoots` / fails `assertPathInScope`  
4. Is a symlink (lstat) — never follow  
5. Escapes via `..` beyond allowed root after `path.resolve`  
6. Absolute path outside configured roots  

Emit `partial` with code `INCLUDE_REFUSED` and continue other candidates.

## Budgets (normative defaults)

| Budget | Default | Notes |
|---|---|---|
| Max Include depth | `8` | From entry file |
| Max Include files opened | `64` per entry observation | Shared with walk file budget courtesy |
| Max glob matches per Include | `32` | Deterministic sort by path |
| Max file bytes | scope `maxFileBytes` | Per file via `readFileNoFollow` |

Exceed → `partial` `INCLUDE_BUDGET`; emit observation from what was already parsed when SSL directives exist (honest partial), else skip emission and keep failure row.

## Merge semantics

- Directives accumulate across the resolved graph into **one** observation per **entry** candidate file that itself (or via includes) yields ≥1 supported SSL signal.
- Later directives append; arrays unique-preserve order (first-seen wins for uniqueness).
- Conflicting `SSLEngine on/off` → record last-seen value in metadata; note conflict in evidence notes (no silent pick of “best security”).
- `contentFingerprint` binds **entry file bytes only** (stable identity). Include contribution listed in notes as `includedFiles=…` path list (scoped relative or absolute strings) — not opened cert material.

## Non-resolution

| Input | Result |
|---|---|
| nginx / HAProxy files without Apache SSL markers | Not this collector’s job (`tls-config`) |
| Runtime `httpd -t` / dump_run_cfg | Out of scope |
| Live TLS probe | `tls-endpoint` only |
| Opening `SSLCertificateKeyFile` | **Forbidden** |
