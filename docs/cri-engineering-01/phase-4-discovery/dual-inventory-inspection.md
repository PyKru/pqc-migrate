---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-DISCOVERY-02 — Dual-inventory inspection (Model A vs Model B)

| Field | Value |
|---|---|
| Task | **CRCR-60** / `CRI-ENGINEERING-01` Phase **4** |
| Slice | **CRI-DISCOVERY-02** Model A integration (reconcile **without** merge) |
| Freeze | `CRI_DISCOVERY_02_MODEL_A_INTEGRATION` |
| Phase 3 re-IR | **VERIFIED_WITH_LIMITATIONS** @ `81891ab` |
| Recorded | 2026-12-03T07:49Z (UTC) |

## Actual surfaces (inspected)

| Dimension | Model A (PQM / estate) | Model B (collector / CBOM) |
|---|---|---|
| Type SoT | `migration/discovery/types.ts` (`DiscoveredDependency`, `DiscoveryReport`) | `capabilities/discovery/types.ts` (`CryptographicAsset`, `DiscoveryRunResult`); `discovery/types.ts` compat re-export |
| Engine | `discoverCryptoEstate` / `migration/discovery/scan.ts` (+ infra assessors) | `runDiscovery` / collectors under `discovery/collectors/` |
| CLI | `pqc discover --path …` | `pqc discovery run --collectors …` |
| Confidence vocab | `ConfidenceLevel` (`confirmed` / `inferred` / …) | `ObservationKind` (`DIRECTLY_OBSERVED` / `PARSED_FROM_CONFIGURATION` / …) |
| Same-model dedupe | path\|algorithm\|purpose Map | `deduplicateAssets` / `computeAssetId` |
| Labels | `createModelAAssetRef` | `createModelBAssetRef` |

Infrastructure assessors under `infrastructure/{certificates,tls,ssh,…}` **augment Model A** — they are **not** Model B collectors.

## What this phase does **not** do

- Does **not** merge Model A and Model B into one asset SoT (ADR 0002).
- Does **not** flip `crossModelEquivalence` away from `"not_asserted"`.
- Does **not** delete either inventory because the peer scan omitted a row (**absence ≠ deletion**).
- Does **not** treat discovery / correspondence as exposure **CONFIRMED** (**discovered ≠ confirmed**; INV-CUST remains).
- Does **not** reopen product Phase 3 / BENCH expansion, CRI-00, rename, SoftHSM-as-hardware, or Phase 3 SSH fingerprint remediations.

## Shared contracts added

| Module | Role |
|---|---|
| `shared/domain/assets/inventory-identity.ts` | Existing labels + refuse (preserved) |
| `shared/domain/assets/inventory-reconciliation.ts` | **New** deterministic reconcile report |
| ADR 0002 amendment | Reconcile-without-merge honesty |
