---
cursor:
  subagentId: "bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd"
---

# Phase 7 §7.2 — Security review

| Field | Value |
|---|---|
| Task | **CRCR-60** / `CRI-ENGINEERING-01` Phase **7** |
| Reviewed tip | `5cec102608426cc6c99f4a3ebfd20e1d76a354d4` |
| Recorded | 2026-12-03T08:16Z (UTC) |
| Result | **PASS WITH LIMITATIONS** |

## Hold composition (most-restrictive)

| Hold | Live posture |
|---|---|
| CRI-00 EXTERNAL_HOLD | Preserved (scaffolding + prior IRs; not reopened) |
| Product Phase 3 / BENCH-03/04 expansion | **NOT_AUTHORIZED** for engineering expansion despite tip lab `*_AUTHORIZED` tokens |
| FORBIDDEN auto-replace / prod crypto | `pqmFacadeAuthorizesProductionMigration()===false`; execute refuses without `--authorize YES` |
| Never `CONTINUOUS_INGESTION_READY` | `continuousIngestEmitsReady()===false`; cycles `readinessClaim=null` |
| No rename to `cri` | `package.json` name `pqc-migrate` |
| Hard-false façades | PQM / assurance / migration-assurance helpers **false** |
| SoftHSM ≠ hardware | Carry-forward (not weakened this tip) |

## Adversarial security probes (this IR)

| Probe | Result |
|---|---|
| Unauthorized continuous-ingest auth | **Throws** `CriDomainError` |
| Migration execute without authorize | **Refuses** |
| Historical reconcile history rewrite | **Throws** |
| Reconcile run replay | **Throws** `LIFECYCLE_VIOLATION` |
| Multifile forged `approvalImpliesVerified` | Verify **FAIL** |
| Dual-inventory `refuseCrossModelMerge` | **Throws** |
| Failed reconcile watermark | **Unchanged** |
| SSH COLLECT-02 suite | **9/9** (file-byte = INV-CUST path intact) |
| Semgrep health remediation suite | **3/3** |

## Residual security limitations

1. Same-host process lock only (no multi-host / distributed bus — correctly non-claimed).  
2. ADV-006 multifile store power-loss residual (lab).  
3. Auth doc debt (Phase 0 L4) — tip still carries `*_AUTHORIZED` product tokens; mission bind remains most-restrictive **NOT_AUTHORIZED** for expansion.  
4. Bare `node cli/pqc-migrate.ts` hits ESM directory-import friction; `tsx` path works — operator surface hygiene, not hold break.
