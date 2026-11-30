# Dependabot PR review — v0.1.0 pilot baseline

**Date (UTC):** 2026-11-30  
**Package version:** `0.1.0` (unchanged)  
**Repo:** `PyKru/pqc-migrate`  
**Policy:** Do not merge major upgrades merely because Dependabot opened them. Prefer pilot stability. Document decisions; merge only compatible updates individually after review.

Current runtime: TypeScript **5.9.3** · `@types/node` **22.20.7** · Node **v22.23.4** · Actions `checkout@v5` · `upload-artifact@v4` · `codeql-action@v3`.

---

## Summary

| PR | Change | Decision | Rationale |
|----|--------|----------|-----------|
| [#8](https://github.com/PyKru/pqc-migrate/pull/8) | `@types/node` 22.20.7 → **26.6.6** | **DEFER** | Major types jump while `engines` still target Node 20/22/24; keep types aligned with Node 22 for the pilot baseline |
| [#7](https://github.com/PyKru/pqc-migrate/pull/7) | `typescript` 5.9.3 → **7.0.2** | **DEFER** | Major compiler upgrade; `eslint-config-next` / `typescript-eslint` peer range is `typescript: ">=4.8.4 <6.1.0"` — TS 7 conflicts with current lint stack |
| [#3](https://github.com/PyKru/pqc-migrate/pull/3) | `actions/checkout` 5 → **7** | **DEFER** (post-pilot) | Workflow-only; low code risk but unvalidated on this baseline — revisit after design-partner window |
| [#2](https://github.com/PyKru/pqc-migrate/pull/2) | `actions/upload-artifact` 4 → **7** | **DEFER** (post-pilot) | Major action bump can change artifact APIs; keep CI green and predictable for evaluators |
| [#1](https://github.com/PyKru/pqc-migrate/pull/1) | `github/codeql-action` 3 → **4** | **DEFER** (post-pilot) | Recently tuned CodeQL config / alert fixes on v3; upgrade in a dedicated CI chore after alerts stay clear |

**No Dependabot PRs merged in this assignment.** Lockfile and version pins preserved.

---

## Detail notes

### PR #8 — `@types/node` → 26

- Diff touches `package.json` + `package-lock.json` only (~16 lock churn lines).  
- Node 26 types ahead of our primary CI Node 22 line.  
- **Security:** types-only; no runtime change. Still defer to avoid ambient type breakage.

### PR #7 — `typescript` → 7

- Large lockfile rewrite (800+ lines) including native `@typescript/typescript-*` optional packages.  
- Peer dependency conflict with `typescript-eslint` / `eslint-config-next` (`<6.1.0`).  
- **Risk:** lint/build breakage on pilot baseline — **do not merge**.

### PRs #1–#3 — GitHub Actions

- Pure workflow bumps (`security.yml` / `ci.yml`).  
- Compatible in principle, but assignment prioritizes reproducible pilot CI.  
- Revisit individually: checkout → upload-artifact → codeql, each with a green Actions run before the next.

---

## Follow-up (after partner evaluation starts)

1. Land Actions bumps one PR at a time with CI green.  
2. Plan TypeScript 6/7 only with an eslint-config-next stack that declares support.  
3. Move `@types/node` when CI Node major and types major are intentional together.
