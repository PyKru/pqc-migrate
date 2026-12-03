---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-HEALTH-01 — Baseline

| Field | Value |
|---|---|
| Task | **CRCR-60** / `CRI-ENGINEERING-01` Phase **1** |
| Slice | **CRI-HEALTH-01** CI / security recovery |
| Baseline tip (pre-fix) | `d8fc6fc6d8d1c44ce8bc5ce01eb268a510294b38` |
| Branch | `engineering/cri-integrated-platform-evolution` |
| Recorded | 2026-12-03T07:19Z (UTC) |
| Freeze token | `CRI_HEALTH_01_CI_SECURITY_RECOVERY` |
| Phase 0 IR | **VERIFIED_WITH_LIMITATIONS** |
| Phase 1 IR | **PENDING** (stop after this slice) |

## GitHub Actions @ tip `d8fc6fc` (PyKru/pqc-migrate mirror)

| Workflow | Run | Conclusion | Notes |
|---|---|---|---|
| `ci.yml` | [47055698624](https://github.com/PyKru/pqc-migrate/actions/runs/47055698624) | **success** | All 9 jobs green (incl. test/lint/build + gates) |
| `security.yml` | [47055698622](https://github.com/PyKru/pqc-migrate/actions/runs/47055698622) | **failure** | Only **SAST (Semgrep)** failed; SCA / secrets / CodeQL / Trivy / ZAP / IAST OK |

### Security job matrix @ tip

| Job | Conclusion |
|---|---|
| SCA (npm audit + OSV) | success |
| Secret Detection (Gitleaks + PEM) | success |
| SAST (CodeQL) `github/codeql-action/*@v3` | success |
| **SAST (Semgrep)** | **failure** — 3 blocking findings |
| IaC + Vuln (Trivy) | success |
| DAST (ZAP baseline) | success |
| IAST (documented N/A) | success |

## Local baseline probes (IW host, tip then post-fix)

| Probe | Tip `d8fc6fc` | Post CRI-HEALTH-01 |
|---|---|---|
| `npm audit --audit-level=high` | 0 vulnerabilities | unchanged |
| `npm run lint` | 0 errors (warnings only) | unchanged intent |
| Bare `tsc --noEmit` (no `.next/types`) | **fail** `LayoutProps` (IR L1) | **pass** (narrow layout typing) |
| `npm run build` | pass (CI + local) | **pass** |
| `npm run boundaries` | 580 / Phase-0 352; unexpected 0 | **580** / unexpected 0 |
| `npm run test:gates` | (CI green) | **pass** |
| `npm test` | README pin 1186 @ `d5a04f9` | **1189** passed · **3** skipped · **197** files |
| Semgrep (same flags as CI) | 3 blocking | **0** findings |

## Holds preserved (mission bind)

- CRI-00 **EXTERNAL_HOLD**
- Phase 3 / BENCH-03/04 expansion **NOT_AUTHORIZED**
- Auto prod cert replace **FORBIDDEN**
- Hard-false locks / no prod crypto migrate / no rename to `cri`
- Never emit `CONTINUOUS_INGESTION_READY`
- **Did not redo PR #48** TypeScript file set

## CodeQL

No upgrade required this slice: tip CodeQL job already **success** on `github/codeql-action/{init,autobuild,analyze}@v3`.
