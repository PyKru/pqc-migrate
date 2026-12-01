# CRI-ENGINEERING-02 — Shared Research Model Vertical Slice

| Field | Value |
|---|---|
| Assignment | `CRI-ENGINEERING-02` |
| Parent authorization | `CRI-ENGINEERING-01` |
| Status | **`CRI_SHARED_RESEARCH_MODEL_VERTICAL_SLICE_IMPLEMENTED_PENDING_REVIEW`** |
| Schema | `cri-srm-1.1.0` |
| Module | [`cri/`](../../../cri/) (extends ENG-01 — no parallel framework) |
| Primary case | CIRG Nov 30, 2026 — https://cirg.org/statements/1/ |
| CLI | `npm run demo:cri:cirg` |
| Tests | `npm run test:cri` |
| Hard boundaries | No CRI-00 changes · No Phase 3 · No assurance-verdict edits · No auto vuln declarations |

## Reconnaissance baseline (pre-change)

| Item | Value |
|---|---|
| HEAD | `7daf0e5` (CRI-ENGINEERING-01 slice) |
| Working tree | Clean for `cri/` (unrelated untracked external reports ignored) |
| Baseline tests | `npm run test:cri` → 13 passed |
| Reused | `cri/*`, CVR digest/provenance patterns, catalog ParameterSets, vitest layout, `pqc-migrate` CLI dispatch |

## Executable capabilities (actual)

1. **Shared model entities** — Algorithm / AlgorithmVariant, ParameterSet, MathematicalFoundation, SecurityAssumption, MathematicalProblem, ResearchSource, ResearchClaim, AttackModel, AttackAssessment, EvidenceRecord, ApplicabilityConclusion (stable ids; versioned store).
2. **Pipeline** — ResearchSource → ProvenanceVerification → ClaimExtraction → ParameterIdentification → AttackClassification → AssetMatching → ApplicabilityConclusion; each stage emits structured inspectable output via `cri cirg`.
3. **Orthogonal attack dimensions** — mathematical / asymptotic / classical resources / quantum resources / experimental / practical — never interchangeable severity.
4. **CIRG fixture** — `tests/fixtures/cri/cirg-statement-1-2026-11-30.json` preserves structured vs unstructured, Ring/Module-LWE scope, asymptotic vs galactic concrete, and refuses fabricated per-set benchmarks.
5. **Adversarial suite** — family blast radius, theory↛practical, param mismatch, missing params, retraction, integrity failure, contradictions, stale params, quantum assumption retention, deterministic reprocess (no duplicate claims).
6. **CLI** — ingest/display/match/explain/verify via `npm run demo:cri:cirg`.

## Sample CIRG applicability behavior

| Asset | Match | Verdict |
|---|---|---|
| ML-KEM-512 (named in CIRG cost footnote; exact id bound) | EXACT | `PARTIALLY_APPLICABLE` (theoretical/asymptotic; not practical break) |
| ML-KEM-768 | PARTIAL_PARAMS | not `APPLICABLE` |
| Family-only ML-KEM row | FAMILY_ONLY | `NOT_APPLICABLE` |
| Missing params | UNKNOWN | `INSUFFICIENT_EVIDENCE` |
| Unstructured claim → ML-KEM asset | none/family fail-closed | not `APPLICABLE` |

## Limitations (explicit)

- CIRG text is **what CIRG reports**, not independent math verification.
- Full per-parameter attack-cost tables are **unknown** — not inferred.
- Quarantined trust class; no broker INTEGRITY_VERIFIED auto-elevation in this slice.
- No production scanning, migration, or organizational exposure automation.
- Stop here for engineering review — do not auto-expand to next CRI phase.

## Reproduce

```bash
npm run test:cri
npm run demo:cri:cirg
```
