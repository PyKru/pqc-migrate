---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-HEALTH-01 — Remediation report

| Field | Value |
|---|---|
| Freeze | **`CRI_HEALTH_01_CI_SECURITY_RECOVERY`** |
| Base | `d8fc6fc6d8d1c44ce8bc5ce01eb268a510294b38` |
| Branch | `engineering/cri-integrated-platform-evolution` |
| IW | `bc-98aa43b8-b633-5919-a16c-8e35d6cae162` |
| Phase 1 IR | **PENDING** — stop for Independent Review |

## Summary

Recovered tip security workflow from **Semgrep 3 blocking findings** via **root-cause code fixes** (no blanket rule suppressions). CI was already green after #48. Narrow L1 layout typing cleared bare `tsc --noEmit`. Fresh suite: **1189** passed · **3** skipped · **197** files; gates + build green; Semgrep **0** findings.

## Changes

| Area | Change |
|---|---|
| `core/interop/cbom/schema-validate.ts` | `allErrors: false` with rationale comment |
| `scripts/cri-module-boundaries.ts` | `fileExportsSymbol` rewritten without non-literal RegExp; exported for regression |
| `src/app/layout.tsx` | `ReactNode` children props (L1 hygiene) |
| `tests/unit/security/cri-health-01-semgrep-remediation.test.ts` | Regression locks |
| `docs/cri-engineering-01/**` | Phase 0 inventory + IR land; Phase 1 health pack |

## Verification (post-fix, this host)

| Command | Result |
|---|---|
| Semgrep (CI-equivalent flags) | **0 findings** |
| `npx vitest run` health + cbom-schema + module-boundaries | **14/14** |
| `./node_modules/.bin/tsc --noEmit` | **exit 0** |
| `npm run build` | **exit 0** |
| `npm run boundaries` | OK · edges **580** · unexpected **0** |
| `npm run test:gates` | **pass** |
| `npm test` | **1189** passed · **3** skipped · **197** files |
| `npm audit --audit-level=high` | **0** |

## Explicit non-actions

- Did **not** redo PR #48 TypeScript patches  
- Did **not** expand Phase 3 / BENCH-03/04  
- Did **not** add Semgrep `--exclude-rule` for the failing rules  
- Did **not** bump CodeQL (already green on `@v3`)  
- Did **not** claim continuous-ingest ready / prod migrate / rename  

## IR handoff

Coordinator: dispatch IR `bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd` against this Phase 1 pack + PR diff. **Do not start Phase 2** until Phase 1 IR PASS + coordinator authorization.
