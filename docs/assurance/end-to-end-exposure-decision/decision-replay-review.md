# Decision replay and explainability

## What is reproducible today

- Given identical findings + assets + KB version, `assessExposures` yields the same `state` and deterministic `assessmentId` (E2E-30 sameState/sameId).  
- Exposure and recommendation objects carry rationale strings and linked IDs.

## What is missing for full replay

A first-class replay record bundling:

- Source artifact hashes / integrity report  
- Observation IDs and inventory snapshot hash  
- Finding + claim normalization versions  
- Matching / exposure / recommendation policy versions  
- Timestamps and engine versions end-to-end  

is **not** persisted as a single sealed decision package (E2E-30 PARTIAL).

Deterministic functions ≠ sealed historical replay with integrity-bound inputs.
