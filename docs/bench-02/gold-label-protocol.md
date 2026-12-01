# BENCH-02 Gold-Label Protocol

**Corpus version:** `bench-02-v1.0.0`  
**Gold SHA-256:** `a37b12ae0ec3e5b7ab8da2081c735c805efe263a745b1878aa7e1a80ab61432c`  
**File:** `corpus/gold-labels.json` (versioned separately from `case-results.json`)

## 1. Independence rule

Gold labels are assigned from **scenario design rules** and published identity facts **before** any call into baseline `944612e`. The platform output is never used as the answer key.

Harness order:

1. `buildCorpus()` → dual-label each case  
2. Write `cases.json` + `gold-labels.json` and hash them  
3. Import baseline and evaluate  

## 2. Dual-reviewer protocol

| Role | ID | Duty |
|---|---|---|
| Labeler A | `BENCH02-Labeler-A` | Primary design-rule outcome + rationale |
| Labeler B | `BENCH02-Labeler-B` | Independent re-derivation; may disagree |
| Adjudicator | `BENCH02-Adjudicator` | Resolves disagreements; may lower confidence |

These are **protocol reviewer roles** enforcing separation of concerns. They are not an external multi-institution cryptanalysis panel. That limitation is published in `independent-review.md` and `executive-findings.md`.

## 3. Fields recorded per case

- `caseId`, corpus version (file-level)
- `expectedImpactOutcome`
- `expectedMatchQuality` (when applicable)
- `theoreticalVsPractical`
- `expectedLifecycleAfterMutation` / `expectedFreshnessAfterOob` / `expectedTrustGate` (when applicable)
- `confidence` ∈ {HIGH, MEDIUM, LOW}
- `unresolvedAmbiguity` (required when evidence is incomplete or dual outcomes are acceptable)
- `labelerA` / `labelerB` (rationale + timestamp; B includes `agrees`)
- `adjudication` when B disagrees

Source IDs, URLs/DOIs, and publication dates live on the case + source register; gold references outcomes, not platform digests.

## 4. Decision rules (summary)

| Condition | Expected outcome |
|---|---|
| Elevated `INDEPENDENT_VERIFIED` + exact PS match | `CONFIRMED_APPLICABILITY` |
| Elevated independent + same family, different PS | `POTENTIAL_APPLICABILITY` (`PARTIAL_PARAMS`) |
| Family mismatch (e.g., ML-DSA vs ML-KEM asset) | `NOT_APPLICABLE` |
| Missing PS metadata | `INSUFFICIENT_EVIDENCE` |
| Non-elevated theoretical / source-assertion / quarantine | `QUARANTINED_EVIDENCE` (F-H2 ingest default) |
| Injected contradiction | `CONFLICTING_EVIDENCE` |
| Artifact tamper | `INTEGRITY_FAILED` |
| Decision / OOB mutation after confirm | lifecycle `INVALIDATED` / freshness `KNOWN_STALE` as applicable |
| Presentation-only mutation | lifecycle remains `ACTIVE` |

**Confirmed applicability is never gold-labeled** for non-elevated, theoretical-only, source-assertion, quarantine, headline-only, or integrity-failed paths.

## 5. Disagreements in v1.0.0

Exactly **3** cases had Labeler B disagreement: `B02-0076`, `B02-0077`, `B02-0078` (unrelated assets).

- A preferred `NOT_APPLICABLE`
- B accepted `NOT_APPLICABLE` **or** `INSUFFICIENT_EVIDENCE` as fail-closed non-CONFIRMED
- Adjudication retained A’s primary label, recorded ambiguity, set confidence MEDIUM
- Evaluation treats both non-CONFIRMED platform outcomes as outcome matches for these adjudicated cases only

No disagreements were silently forced to consensus.

## 6. Ambiguity policy

Do not manufacture certainty:

- Resource-tagged quantum-favorable theory cases: confidence MEDIUM + unresolved note
- Contradiction wiring: MEDIUM until harness wires opposing evidence (still expect non-CONFIRMED / CONFLICTING)
- Soft adjudicated unrelated assets: published dual acceptable outcomes

## 7. What gold does *not* assert

- That asymptotic Module-LWE math is “false”
- That secondary blogs are “fraud”
- That the platform’s internal claim IDs are scientifically authoritative
- Enterprise readiness or third-party certification
