# Proposed Implementation Slices (Unauthorized)

| Assignment | `CRI-RESEARCH-MODEL-DESIGN-01` |
| Note | **Staging plan only.** Requires CRI-00 progress as applicable + **separate A5** before any slice ships. |

## Slice 0 — Design freeze (this assignment)

| Item | Status |
|---|---|
| Shared model architecture + adversarial matrix | **Complete (design)** |
| Implementation | Not started / not authorized |

## Slice 1 — Immutable ParameterSet + taxonomy registry

| Depends on | A5; shared model design |
|---|---|
| Deliver | ParameterSet/AlgebraicStructure/ProblemFamily CRUD-or-append API; hash identity |
| Tests | Sibling sets distinct; hash collision/alias tests |
| Acceptance | No two different numeric tuples share an id; family claim cannot auto-bind all sets |
| Auth | **Unauthorized now** |

## Slice 2 — ResearchClaim dimensions + evidence links

| Depends on | Slice 1; CVR disclosure reuse |
|---|---|
| Deliver | ResearchClaim + ClaimDimensionRecord + EvidenceLink; no practicality auto-fill |
| Tests | ADV-SRM-03 promotion ban; contradiction retention |
| Acceptance | Asymptotic assert leaves DIM_PRACTICAL unset/NOT_APPLICABLE by default |
| Auth | **Unauthorized now** |

## Slice 3 — ApplicabilityDetermination engine

| Depends on | Slice 2 |
|---|---|
| Deliver | Per ParameterSet×AttackModel determinations; INVALIDATED on param change |
| Tests | ADV-SRM-01, 02, 09 |
| Acceptance | Subset Module-LWE applicability does not mark siblings APPLICABLE |
| Auth | **Unauthorized now** |

## Slice 4 — CRI-02 complexity / resource / practicality objects

| Depends on | Slices 1–3 (shared ids) |
|---|---|
| Deliver | ComplexityResult, ResourceEstimate, PracticalityAssessment, favorable-assumption flags |
| Tests | ADV-SRM-03, 04, 06 |
| Acceptance | Favorable quantum assumptions visible; conflicts DISPUTED |
| Auth | **Unauthorized now** |

## Slice 5 — InventoryBinding (exact match only by default)

| Depends on | Slice 3; inventory ids |
|---|---|
| Deliver | Bindings with matchQuality; FAMILY_ONLY fail-closed |
| Tests | ADV-SRM-07, 08 |
| Acceptance | No EXACT applicability from family-only match |
| Auth | **Unauthorized now** |

## Slice 6 — Retraction / integrity fail-closed

| Depends on | Slices 2–5 |
|---|---|
| Deliver | CorrectionEvent cascade; INTEGRITY_FAILED handling |
| Tests | ADV-SRM-05, 10 |
| Acceptance | Retracted support cannot leave dependents ACTIVE |
| Auth | **Unauthorized now** |

## Slice 7 — Adversarial suite + independent review

| Depends on | Slices 1–6 implemented |
|---|---|
| Deliver | Automated ADV-SRM-* suite; IR pack |
| Acceptance | Independent reviewer reproduces reasoning from recorded evidence |
| Auth | **Unauthorized now** |

## Staging note

CRI-01-facing slices (1–3, 5) and CRI-02-facing slice (4) **share** ParameterSet/Evidence identities from the start. Do not implement Slice 4 against a fork of Slice 1.
