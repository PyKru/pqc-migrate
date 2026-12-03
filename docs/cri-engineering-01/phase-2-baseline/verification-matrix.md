---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-BASELINE-01 — Verification matrix

| Field | Value |
|---|---|
| Task | **CRCR-60** / `CRI-ENGINEERING-01` Phase **2** |
| Slice | **CRI-BASELINE-01** post-health integrated-branch verification |
| Tip / packTip | `067d68462329f0f10063dc9e32aabcb6a719fd11` |
| Verification lineage | Code remediations @ `5c7fe94…`; pack land @ `067d684…` (docs-only delta; IR R1) |
| Branch | `engineering/cri-integrated-platform-evolution` |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/49 (draft) |
| Freeze | `CRI_BASELINE_01_POST_MERGE_VERIFICATION` |
| Recorded | 2026-12-03T07:26Z (UTC) |
| Phase 1 IR | **VERIFIED_WITH_LIMITATIONS** |
| Phase 2 IR | **PENDING** — STOP before Phase 3 collectors |

## Verdict

**PASS (baseline)** — full verification suite re-executed on integrated tip `067d684`; TX-DEP-006 `cvr→migration` **0**; unexpected boundaries **0**; hard-false locks intact; Phase 1 Semgrep remediations preserved; holds / most-restrictive binds unchanged. **No collector engineering started.**

## Fresh suite (re-executed — not copied)

| Check | Result | Exit |
|---|---|---:|
| Bare `tsc --noEmit` | pass (L1 layout hygiene retained) | 0 |
| `npm run build` | pass (Next 16.4.6) | 0 |
| `npm run lint` | 0 errors · 28 warnings | 0 |
| `npm audit --audit-level=high` | 0 vulnerabilities | 0 |
| `npm run boundaries` | edges **580** / Phase-0 **352** · unexpected **0** | 0 |
| TX-DEP-006 (`cvr→migration`) | **0** (CLOSED) | OK |
| `npx vitest run tests/unit/cri-transform/` | **78** files · **321** passed | 0 |
| CRI-HEALTH-01 Semgrep regression | **3/3** passed | 0 |
| `npm run test:gates` | pqc / runtime / hsm-kms / security green | 0 |
| `npm test` | **197** files · **1189** passed · **3** skipped | 0 |
| Semgrep (CI-equivalent flags) | **0 findings** | 0 |
| `npm run pqc -- --version` | `pqc-migrate 0.1.0` | 0 |
| `migration execute` (no authz) | Refusing execute without `--authorize YES` | 0 |

## Hard-false locks (runtime)

| Helper | Value |
|---|---|
| `planningImpliesExecution` | **false** |
| `executionImpliesCutover` | **false** |
| `pqmFacadeAuthorizesProductionMigration` | **false** |
| `assuranceFacadeWeakensEvidenceIsolation` | **false** |
| `assuranceFacadeWeakensIdentityAuth` | **false** |
| `assuranceFacadeRewritesVerdicts` | **false** |
| `resiliencePostureImpliesCertification` | **false** |
| `resiliencePostureImpliesProductionCutover` | **false** |
| `resiliencePostureImpliesHoldReopen` | **false** |
| `appsCliRewritesWorkingCli` | **false** |
| `appsCliOperatorRoutesRewriteWorkingCli` | **false** |
| `legacyCliRemainsSoT` | **true** |
| `provenanceImpliesCertification` | **false** |

## Phase 1 remediation preservation

| Lock | Observed |
|---|---|
| Ajv `allErrors: false` | present · no `allErrors: true` |
| No `new RegExp(\`…${symbol}\`)` in export scan | confirmed |
| Layout `ReactNode` children | present |

## Holds / mission bind (unchanged)

CRI-00 **EXTERNAL_HOLD** · Phase 3 / BENCH-03/04 expansion **NOT_AUTHORIZED** · auto prod cert **FORBIDDEN** · no rename to `cri` · no prod crypto migrate · never emit `CONTINUOUS_INGESTION_READY`.
