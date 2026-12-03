---
cursor:
  subagentId: "bc-4ebcb144-98ad-5165-af4a-b815fc774336"
---

# Implementation report — Apache TLS CollectionSourceKind hygiene (R5)

| Field | Value |
|---|---|
| Mission | Resolve tip `tsc` TS2322: `filesystem_apache_tls` ∉ `CollectionSourceKind` |
| Worker | `bc-4ebcb144-98ad-5165-af4a-b815fc774336` |
| Repo | `krutik-shah/pqc-migrate` (Origin) |
| Base tip | `eb98aa2c9bab9ef5831404bbf7550a89d4f3b2b1` |
| Worker tip | `55a78116c216acef94189be41e1cc3edeea2472e` |
| Branch | `cursor/apache-tls-source-kind-hygiene-4336` |
| Recorded | 2026-12-03T23:43Z (UTC) |

## Problem

After Apache TLS #66, tip `tsc --noEmit` failed at three sites with TS2322 because runtime/const `filesystem_apache_tls` was not a member of `CollectionSourceKind`:

1. `capabilities/discovery/apache-tls-provenance.ts:108`
2. `capabilities/discovery/apache-tls-provenance.ts:123`
3. `discovery/conformance/adapters/registry.ts:449` (fixture `expectedCollectionSourceKind`)

COLLECT-05 IR classified this as **R5** — tip typing hygiene, **not** an aggregation reopen.

## Fix

| Change | Detail |
|---|---|
| Union | Add `"filesystem_apache_tls"` to `CollectionSourceKind` in `capabilities/discovery/types.ts` (adjacent to `filesystem_tls_config`) |
| Fixture typing | Registry profile `expectedCollectionSourceKind: "filesystem_apache_tls"` now typechecks without cast |
| Provenance distinctness | Unchanged: `EvidenceSourceKind` still excludes collection profiles; bridge refuse + compile-time lock retained |
| Regression test | `tests/unit/discovery-engine/apache-tls-collection-source-kind.test.ts` — compile-time `AssertExtends` / `AssertNotExtends` + runtime smoke |

## Files changed

| Path | Action |
|---|---|
| `capabilities/discovery/types.ts` | +1 union member |
| `tests/unit/discovery-engine/apache-tls-collection-source-kind.test.ts` | new |

**Not changed:** aggregation / CBOM bridge / CL-06 / assurance / historical verdicts / Model A/B / generated artifacts.

## Verification

| Command | Result |
|---|---|
| `./node_modules/.bin/tsc --noEmit` | **pass** (exit 0; was 3× TS2322) |
| `vitest` apache-tls-discovery-01 + apache-tls-collection-source-kind + cri-collect-05-cbom-aggregation | **27**/27 |
| `vitest` discovery-operator-sot-01-honesty + inventory-reconciliation + `*cbom*` suites | **31**/31 across 6 files |
| `vitest` discovery-engine/conformance/ | **26**/26 |
| Generated-file churn | **None** (only the two intended paths) |

Raw logs: `/cursor/stores/bc-bd076739-f4ef-4374-9b14-c29d9ade6a85/internal/cri-apache-tls-source-kind/`

## Residuals

| Id | Note | Disposition |
|---|---|---|
| R4 (COLLECT-05) | Adversarial aggregation fixture still uses subset of collectors | Out of scope — hygiene only |
| Origin Actions green | Not claimed from this worker | IR / CI may confirm |
| Historical IR L1 | COLLECT-05 correctness IR still records tip-`tsc` limitation until this merges | Expected; this PR is the remediation |

## Explicit non-findings / non-work

- No COLLECT-05 aggregation redesign
- No Model A/B consolidation
- No CL-06 reopen
- No assurance semantics / historical verdict changes
- No live cloud / Phase 3 / holds

## Independent Reviewer handoff

| Field | Value |
|---|---|
| Exact tip SHA | `55a78116c216acef94189be41e1cc3edeea2472e` |
| Base SHA | `eb98aa2c9bab9ef5831404bbf7550a89d4f3b2b1` |
| Challenge focus | Union membership; three former TS2322 sites clean; provenance `sourceKind` still ≠ `filesystem_apache_tls`; aggregation untouched |
| Merge | Human-gated — **do not** self-merge |
