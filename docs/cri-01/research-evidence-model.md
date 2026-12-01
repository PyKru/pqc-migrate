# CRI-01 Research Evidence Model

| Field | Value |
|---|---|
| Assignment | `CRI-01-ARCHITECTURE-PROPOSAL-01` |
| Status | **Proposal only — not implemented** |
| Reuses | CVR research ingest, integrity gate, disclosure digests, correction/retraction fields |

## Principles

1. **Immutable source provenance** — bytes identified by digest (CVR disclosure identity).  
2. **Primary ≠ commentary** — explicit evidence class.  
3. **Credibility ≠ verification** — reputation never substitutes for technical checks.  
4. **Contradictions preserved** — do not delete losing sides; record dispute edges.  
5. **Trust classification explicit** — see [`trust-dependency-analysis.md`](./trust-dependency-analysis.md).

## Evidence classes

| Class | Code | Description |
|---|---|---|
| Primary research paper | `EV_PRIMARY_PAPER` | Original scholarly/technical paper |
| Author disclosure | `EV_AUTHOR_DISCLOSURE` | Author notes, blogs, coordinated disclosure text |
| Independent mathematical analysis | `EV_INDEP_ANALYSIS` | Third-party math assessment (e.g. CIRG statement) |
| Reproduction | `EV_REPRODUCTION` | Independent reproduction of attack/experiment |
| Benchmark results | `EV_BENCHMARK` | Measured performance of algorithms/attacks |
| Resource estimates | `EV_RESOURCE_ESTIMATE` | Concrete cost models (classical/quantum) |
| Parameter-specific evaluation | `EV_PARAM_EVAL` | Evaluation bound to named ParameterSet(s) |
| Contradictory research | `EV_CONTRADICTION` | Explicit conflicting result |
| Retraction / correction | `EV_RETRACTION` | Retraction notices, errata, corrections |

## Evidence schema (logical fields)

| Field | Requirement |
|---|---|
| `evidenceId` / disclosureId | Stable; digest-bound when bytes exist |
| `evidenceClass` | One of the codes above |
| `contentDigest` | SHA-256 of bytes when available |
| `retrievalMethod` | Allowlisted local / broker custody / unavailable |
| `trustClass` | `UNTRUSTED` · `QUARANTINED` · `INTEGRITY_VERIFIED` · `REVIEW_ATTESTED` (see trust doc) |
| `authors` / `venue` / `publishedAt` | Provenance metadata (not trust proof) |
| `parameterSetRefs` | Optional links to `ParameterSet` |
| `claimDimensionTargets` | Which scientific dimensions this evidence speaks to |
| `reproductionOf` | Optional edge to primary evidence |
| `contradicts` | Optional edges |
| `supersedes` / `correctionStatus` | Align with CVR correction/retraction |
| `commentaryOf` | If secondary commentary, must point to primary |

## Primary vs commentary

| Kind | Rule |
|---|---|
| Primary | Directly supports a dimension assertion |
| Commentary | Interprets primary; **cannot** alone set `INDEPENDENTLY_SUPPORTED` |
| Independent analysis | May upgrade epistemic state only for dimensions it actually analyzes |

CIRG’s assessment of Anthropic’s findings is modeled as `EV_INDEP_ANALYSIS` (and possibly commentary relative to unpublished underlying work)—**not** as proof that the unpublished mathematics was verified by this project.

## Integrity and custody

| Path | Meaning |
|---|---|
| Sync local ingest | May be `UNTRUSTED` / `QUARANTINED` for integrity-trusted conclusions (IR-INT-01) |
| Broker custody | Candidate for `INTEGRITY_VERIFIED` object custody under Phase 2 broker TCB |
| Authenticated review attestation | `REVIEW_ATTESTED` only with real WebAuthn path (IR-INT-03) |

## Retractions and corrections

Reuse CVR disclosure correction/retraction semantics. CRI-01 applicability determinations referencing retracted evidence must transition to `RETRACTED` / reassess triggers—not silent keep-alive.

## Non-goals

- No automated journal impact-factor trust scores as verification.  
- No scraping implementation in this proposal.  
- No claim that local CI reproduction equals global scientific consensus.
