# Dependabot PR review — v0.1.0 pilot baseline

**Date (UTC):** 2026-11-30 (updated after CI status review)  
**Package version:** `0.1.0` (unchanged)  
**Repo:** `PyKru/pqc-migrate`  
**Policy:** Merge compatible updates individually when CI is green. Defer majors that break the pilot baseline. Do not merge merely because Dependabot opened the PR.

Pinned runtime on `main`: TypeScript **5.9.3** · `@types/node` **22.20.7** · Node **22** line · CodeQL action **v3**.

---

## Decisions (CI-informed)

| PR | Change | CI on PR | Decision | Rationale |
|----|--------|----------|----------|-----------|
| [#3](https://github.com/PyKru/pqc-migrate/pull/3) | `actions/checkout` 5 → **7** | **14/14 green** | **MERGE (landed on main)** | Workflow-only; full CI green on the PR |
| [#2](https://github.com/PyKru/pqc-migrate/pull/2) | `actions/upload-artifact` 4 → **7** | **14/14 green** | **MERGE (landed on main)** | Workflow-only; full CI green on the PR |
| [#8](https://github.com/PyKru/pqc-migrate/pull/8) | `@types/node` 22 → **26** | 13/14 — `test` green; LocalStack soak red | **DEFER / close** | Major types jump vs Node 22 engines; soak failure is stale LocalStack *services* healthcheck on the Dependabot branch (main already uses step-started LocalStack 3.8.1) — not a reason to take Node 26 types |
| [#7](https://github.com/PyKru/pqc-migrate/pull/7) | `typescript` 5.9 → **7** | `test` **fails** + soak red | **DEFER / close** | Major compiler; breaks `test`; peer conflict with `typescript-eslint` / `eslint-config-next` (`<6.1.0`) |
| [#1](https://github.com/PyKru/pqc-migrate/pull/1) | `codeql-action` 3 → **4** | Multiple red (8/13) | **DEFER / close** | Stale vs current security workflow; re-open after rebase once Actions bumps settle; keep CodeQL v3 with recent alert/config work |

---

## What was applied on `main`

Workflows now use:

- `actions/checkout@v7`
- `actions/upload-artifact@v7`

CodeQL remains `@v3` until a dedicated green PR.

After GitHub sync, Dependabot PRs **#2** and **#3** are obsolete (close as superseded). Close **#1**, **#7**, **#8** as deferred for the pilot window.

---

## Follow-up

1. Owner: sync Origin → GitHub, then close superseded/deferred Dependabot PRs.  
2. Revisit CodeQL v4 on a fresh branch from current `main`.  
3. TypeScript 6/7 only with an eslint stack that declares support.  
4. `@types/node` major only with an intentional Node major alignment.  
