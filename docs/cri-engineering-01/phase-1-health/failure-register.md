---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-HEALTH-01 — Failure register

Baseline tip: `d8fc6fc` · Security run `47055698622` · Semgrep job `144078376435`.

## F-01 — Ajv `allErrors: true` (Semgrep blocking)

| Field | Value |
|---|---|
| Rule | `javascript.ajv.security.audit.ajv-allerrors-true.ajv-allerrors-true` |
| Location | `core/interop/cbom/schema-validate.ts:64–71` |
| Class | **Genuine** — unbounded Ajv error allocation → DoS class under adversarial documents |
| CI impact | Semgrep `--error` fails security workflow |
| Root cause | Official CycloneDX schema helper compiled Ajv with `allErrors: true` for multi-issue reporting |
| Disposition | **Remediated** — set `allErrors: false`; structural subset validator still supplies early multi-issue detail |
| Suppression | **None** |

## F-02 / F-03 — Non-literal `RegExp` from SoT symbol (Semgrep blocking ×2)

| Field | Value |
|---|---|
| Rule | `javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp` |
| Location | `scripts/cri-module-boundaries.ts:2263–2266` (two `new RegExp(\`…${symbol}…\`)` call sites) |
| Class | **Tooling / controlled-input** — `symbol` is an internal shared-domain SoT identifier, not HTTP user input; still fails CI and is a ReDoS-shaped pattern |
| CI impact | Two blocking findings; Semgrep job fail |
| Root cause | Dynamic RegExp interpolation for export-symbol detection |
| Disposition | **Remediated** — identifier allowlist + string/`indexOf` export detection; **no** `new RegExp` with `${symbol}` |
| Suppression | **None** (not `--exclude-rule`) |

## F-04 — Bare `tsc` `LayoutProps` (IR L1 observation)

| Field | Value |
|---|---|
| Location | `src/app/layout.tsx` used generated `LayoutProps<"/">` |
| Class | **Hygiene** — fails bare `tsc --noEmit` until `.next/types` exist; `npm run build` already green after #48 |
| CI impact | **None** on tip CI (build uses Next typegen path) |
| Disposition | **Narrow fix** — `{ children: ReactNode }` props; **not** a redo of #48’s 11-file TS set |
| Suppression | N/A |

## Non-failures (recorded for honesty)

| Surface | Tip status |
|---|---|
| `ci.yml` @ `d8fc6fc` | success (all jobs) |
| CodeQL @v3 | success — no upgrade this slice |
| npm audit high+ / OSV / Gitleaks / Trivy / ZAP | success |
| Prior `cfda308` CI failure | Historical; cleared by #48 merge already on tip — **out of Phase 1 redo scope** |
