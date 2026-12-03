---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-BASELINE-01 — Architecture boundaries

Tip / packTip: `067d68462329f0f10063dc9e32aabcb6a719fd11` · `npm run boundaries` / `scanBoundaries()` re-run 2026-12-03T07:26Z (IR R1 tip-pin).

## Summary metrics

| Metric | Value |
|---|---:|
| `crossPackageEdgeCount` | **580** |
| `phase0CrossPackageEdgeCount` | **352** (frozen) |
| `unexpectedViolations` | **0** |
| `unexpectedCycles` | **0** |
| `missingSot` | **0** |
| `missingAllowlistEdges` | **0** |
| `ownershipCount` | **17** |
| `sharedDomainSotCount` | **83** |
| **TX-DEP-006** (`cvr→migration`) | **0** (**CLOSED**) |

## TX-DEP-006 confirmation

`scanBoundaries().edgeCounts` has **no** `cvr→migration` edge (`count` absent / **0**). Former `cvr→migration` cleared by Assurance store leaf (B62); SoT uses allowlisted `capabilities→migration`.

## Top cross-package edges (live)

| From → To | Count |
|---|---:|
| `cvr → capabilities` | 68 |
| `cli → core` | 30 |
| `migration → capabilities` | 30 |
| `cri → capabilities` | 28 |
| `migration → core` | 28 |
| `capabilities → core` | 26 |
| `capabilities → migration` | 23 |
| `scripts → discovery` | 22 |
| `discovery → capabilities` | 21 |
| `scripts → cvr` | 20 |

## Allowlisted violating edges (tip)

| From → To | Count |
|---|---:|
| `core → engines` | 3 |
| `core → migration` | 14 |
| `cri → cvr` | 2 |
| `cri → discovery` | 1 |
| `cri → migration` | 2 |

All listed edges remain allowlisted; **no unexpected** additions.

## Capability façades (smoke)

| ID | Package | Present |
|---|---|---|
| `CRI-RI` | `capabilities/ri` | yes |
| `CRI-Discovery` | `capabilities/discovery` | yes |
| `CRI-PQM` | `capabilities/pqc_migration` | yes |
| `CRI-Assurance` | `capabilities/assurance` | yes |
| `resilience_posture` | `capabilities/resilience_posture` | yes |

CLI SoT remains `cli/pqc-migrate.ts`; `apps/cli` thin entry does not rewrite working CLI (`legacyCliRemainsSoT=true`).

## Collectors posture (baseline — no Phase 3 work)

Model B collectors unchanged under `discovery/collectors/` (`certificates`, `tls-endpoint`, `source-code`, `dependencies`, `ssh`, `passive-network`). **Phase 3 collector expansion not started** (mission bind).
