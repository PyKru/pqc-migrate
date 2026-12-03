# CRI-COLLECT-05 — Adversarial / determinism test report

| Field | Value |
|---|---|
| Suite | `tests/unit/discovery-engine/cri-collect-05-cbom-aggregation.test.ts` |
| Companion regression | certificates / ssh / k8s-tls / tls-config CBOM pointer units; `cbom-schema.test.ts` |

## Commands

```bash
npx vitest run tests/unit/discovery-engine/cri-collect-05-cbom-aggregation.test.ts
npx vitest run tests/unit/discovery-engine/certificates-collect-01.test.ts \
  tests/unit/discovery-engine/ssh-collect-02.test.ts \
  tests/unit/discovery-engine/k8s-tls-collect-02.test.ts \
  tests/unit/discovery-engine/tls-config-collect-03.test.ts \
  tests/unit/interop/cbom-schema.test.ts
```

## Cases

| Case | Expectation | Result |
|---|---|---|
| CL-06 first-row defect | ≥10 (fixture uses **12**) evidence slots across ≥2 collectors; all `evidence.{i}.*` present | **PASS** |
| Unbridged retention | One `bridged=false` slot without invented trustClass | **PASS** |
| No confidence elevation | Per-slot confidence; no asset `pqcmigrate:confidence` max | **PASS** |
| No legacy first-row aliases | `pqcmigrate:sharedProvenanceId` (unindexed) absent | **PASS** |
| Determinism / idempotency | Two exports → identical JSON; sort independent of insert order | **PASS** |
| No static→runtime inference | tls-config components do not invent dependsOn onto certificates | **PASS** |
| Official schema | Adversarial fixture validates against pinned 1.6 schema | **PASS** |
| Multi-collector lab E2E | certificates+ssh+k8s-tls+tls-config; all digests retained on re-export | **PASS** |
| Band non-collapse | Conflicting `low`/`high` bands both retained | **PASS** |

## CL-06 fixture detail

Synthetic inventory: one certificate asset, **12** evidence rows shuffled across `certificates`, `ssh`, `kubernetes-tls`, `tls-config`, `source-code` (5 collectors). Pre-fix bridge would emit a single provenance property block then `break`; post-fix emits `evidenceCount=12` / `bridgedEvidenceCount=11`.

## Observed local counts (implementer run)

- COLLECT-05 suite + pointer/schema relatives: **64** tests passed.
- CLI: `cbom validate --schema` on discovery-lab re-export → `ok: true`.
