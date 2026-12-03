---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-COLLECT-02 — Implementation report

| Field | Value |
|---|---|
| Task | **CRCR-60** / `CRI-ENGINEERING-01` Phase **3** |
| Slice | SSH filesystem provenance vertical (**one** vertical) |
| Freeze | `CRI_COLLECT_02_COLLECTOR_EXPANSION` |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/49 (draft) |
| Branch | `engineering/cri-integrated-platform-evolution` |
| Phase 2 IR | **VERIFIED_WITH_LIMITATIONS** (+ R1 tip-pin hygiene) |
| Phase 3 IR (initial) | **REMEDIATION_REQUIRED** @ `2c5ad95` — see [`independent-review.md`](./independent-review.md) |
| Remediation | **R1–R3 landed** @ `81891ab` |
| Phase 3 re-IR | **VERIFIED_WITH_LIMITATIONS** — see [`independent-review-rereview.md`](./independent-review-rereview.md) |
| Recorded | 2026-12-03T07:42Z (UTC) |

## What shipped

| Area | Change |
|---|---|
| Bridge | `capabilities/discovery/ssh-provenance.ts` + `discovery/ssh-provenance.ts` re-export |
| Collector | `discovery/collectors/ssh.ts` applies `withSshProvenanceOverlay` |
| Façade exports | `capabilities/discovery/index.ts` |
| Tests | `tests/unit/discovery-engine/ssh-collect-02.test.ts` |
| Operator | `docs/discovery/ssh-collect-02-operator.md` |
| Pack | `docs/cri-engineering-01/phase-3-collectors/**` |
| Hygiene | Phase 2 IR land + R1 tip pins → `067d684` |

## Phase 3 IR remediation (R1–R3)

| ID | Fix |
|---|---|
| **R1** | SSH **host-key** `contentFingerprint` now hashes **raw source-file bytes** (`fingerprintBytes(text)`), matching INV-CUST / provenance `sourcePath` binding. Key-material identity remains on `publicKeyFingerprint`. |
| **R2** | Unit asserts INV-CUST **negative** (no receipts → `UNKNOWN`) **and positive** (matching receipts → `CONFIRMED_AFFECTED` + `trusted: true`) for ssh-host-key. |
| **R3** | Unit asserts forced `provenanceSourceKind: "filesystem_ssh"` **throws**. |

## Honesty locks retained

| Lock | Status |
|---|---|
| `collectionSourceKind` ≠ provenance `sourceKind` | Enforced (`filesystem_ssh` vs `automated_harness`; throw unit) |
| `provenanceImpliesCertification` → false | Enforced |
| trustClass fixed `locally_reproducible` | Enforced |
| Observation remains `PARSED_FROM_CONFIGURATION` | Enforced |
| Private keys refused | Enforced |
| INV-CUST required for CONFIRMED | Enforced (negative **and** positive unit) |
| Host-key fingerprint = file bytes | Enforced (R1; matches INV-CUST receipt digest) |
| Passive-network untouched | Enforced (hard-negative test) |
| No SoftHSM-as-hardware / no secrets in CBOM | Enforced |

## Verification (IW host)

| Check | Result |
|---|---|
| `npm test` (post-remediation) | **198** files · **1198** passed · **3** skipped |
| Focused `ssh-collect-02` | **9** passed |
| Boundaries (pre-remediation tip; unchanged by remediations) | **584** edges / Phase-0 **352** · unexpected **0** · TX-DEP-006 **0** |

## Explicit non-goals

tls-endpoint binding · passive-network mass engineering · cloud collectors · Model A/B merge · collectors mass-extract · rename · product Phase 3 / BENCH expansion · CRI-00 reopen.

## STOP

Phase 3 re-IR **VERIFIED_WITH_LIMITATIONS** @ `81891ab`. Phase 4 authorized under re-IR §5 (reconcile without silent merge).
