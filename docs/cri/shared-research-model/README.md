# Shared Parameter-Aware Research Model (CRI-01 ∥ CRI-02)

| Field | Value |
|---|---|
| Assignment | `CRI-RESEARCH-MODEL-DESIGN-01` |
| Status | **`CRI_RESEARCH_MODEL_DESIGN_COMPLETE_PENDING_AUTHORIZATION`** |
| Implementation authorized? | **No** |
| Governing plan | [`docs/roadmap/cryptographic-resilience-intelligence-roadmap.md`](../../roadmap/cryptographic-resilience-intelligence-roadmap.md) |
| Design seed | [`docs/cri-01/`](../../cri-01/) @ `a4b8e38` |
| CRI-00 / Phase 3 | Unchanged / unauthorized — this pack does not alter disposition or interim restrictions |

**This status means architecture + adversarial design review are complete. It is not implementation approval.**

## Why one shared model

| Capability | Question answered |
|---|---|
| CRI-01 | What mathematical problem/structure does a construction rely on? |
| CRI-02 | What does research change about that problem (asymptotic → practical)? |

Disconnected models cause inconsistent scientific claims and costly integration. **Design together; stage implementation later** (still requiring separate A5).

## Pack index

| Deliverable | File |
|---|---|
| Entity & relationship model | [`entity-relationship-model.md`](./entity-relationship-model.md) |
| States & transitions | [`states-and-transitions.md`](./states-and-transitions.md) |
| Data dictionary & examples | [`data-dictionary-and-examples.md`](./data-dictionary-and-examples.md) |
| Claim → parameter → asset traceability | [`claim-parameter-asset-traceability.md`](./claim-parameter-asset-traceability.md) |
| Evidence provenance & retraction | [`evidence-provenance-and-retraction.md`](./evidence-provenance-and-retraction.md) |
| Threat model & trust boundaries | [`threat-model-and-trust-boundaries.md`](./threat-model-and-trust-boundaries.md) |
| Adversarial test matrix | [`adversarial-test-matrix.md`](./adversarial-test-matrix.md) |
| Migration & compatibility | [`migration-and-compatibility.md`](./migration-and-compatibility.md) |
| Open questions & limitations | [`open-questions-and-limitations.md`](./open-questions-and-limitations.md) |
| Staged implementation slices | [`implementation-slices.md`](./implementation-slices.md) |

## Non-negotiable invariants

1. No silent generalization across parameter sets.  
2. No automatic promotion from theoretical result → practical vulnerability.  
3. No loss of source provenance or contradictory evidence.  
4. Retractions and parameter-set changes invalidate dependent conclusions.  
5. Every organizational applicability conclusion traces to exact evidence + asset identity.  
6. Unknown/conflicting evidence stays visible.  
7. Historical assurance verdicts remain unchanged.  
8. Independent reviewers can reproduce reasoning from recorded evidence.

## Hard promotion bans

```text
DIM_THEOREM / DIM_ASYMPTOTIC  ──✕──►  DIM_PRACTICAL
DIM_PRACTICAL                 ──✕──►  organizational exposure (Phase 3 / separate auth)
family-level claim            ──✕──►  all ParameterSets in family
untrusted evidence            ──✕──►  integrity-trusted conclusions
```
