# CRI-ENGINEERING-10 — Research-to-Asset Impact Analysis

| Field | Value |
|---|---|
| Assignment | `CRI-ENGINEERING-10` |
| Baseline | `8182df2` (ENG-08) |
| Parent | CRI-01 / CRI-02 |
| Status | **`CRI_RESEARCH_TO_ASSET_IMPACT_IMPLEMENTED_PENDING_REVIEW`** |
| Schema | `cri-srm-1.4.0` |
| Boundaries | CRI-00 unchanged · Phase 3 unauthorized · no assurance-verdict edits · no auto vuln/migration |

## Capability

End-to-end pipeline that takes newly ingested cryptographic research and determines which assets in a supplied inventory may be affected — with an explainable outcome per claim×asset pair.

### Impact outcomes

| Outcome | Evidence requirement (summary) |
|---|---|
| `CONFIRMED_APPLICABILITY` | Exact parameter match + eligible trust + structure CONSISTENT + eligibility-verified practical path when practical claims apply |
| `POTENTIAL_APPLICABILITY` | Exact/partial relevance for theoretical or partial-params family match — **≠ confirmed vulnerability** |
| `NOT_APPLICABLE` | No match, family-only fail-closed, or contradiction-only |
| `INSUFFICIENT_EVIDENCE` | Missing support/params/structure blocking trusted conclusion |
| `CONFLICTING_EVIDENCE` | Active SUPPORTS and CONTRADICTS both present |
| `QUARANTINED_EVIDENCE` | Source/evidence QUARANTINED / UNTRUSTED / INTEGRITY_FAILED |

Taxonomy proximity alone is **never** proof of applicability.

### Explainable record contents

Every `AssetImpactRecord.explanation` includes: claim, source, evidence, algorithm/parameter match, mathematical assumptions / consistency, attack model, resource assumptions, missing/contradictory evidence, inclusion and exclusion reasons.

### Dependency invalidation

Changes to research claims, source integrity, parameter bindings, attack resource assumptions, or inventory parameter supersession invalidate affected ACTIVE impact records. Historical records are retained (`INVALIDATED` / run `SUPERSEDED`) for reproducible reassessment.

## CLI

```bash
npm run demo:cri:impact
# or
npx tsx cli/pqc-migrate.ts cri impact [--store <dir>] [--repo <dir>] [--seed <s>] [--no-elevate]
npx tsx cli/pqc-migrate.ts cri impact --store <dir> --inventory tests/fixtures/cri/multi-asset-inventory.json
```

Machine-readable JSON includes `run.outcomesSummary`, per-asset `records` with explanations, `deterministicFingerprint`, and `performance`.

## Fixtures

- `tests/fixtures/cri/multi-asset-inventory.json` — 12-asset representative inventory with provenance
- Reuses `tests/fixtures/cri/module-lwe-subset-claim.json` for research input

## Tests

- `tests/unit/cri/impact-analysis.test.ts` — multi-asset, adversarial, determinism, explanation consistency, dependency invalidation, e2e demo + performance (n=12)
- Full `npm run test:cri` regression (ENG-05…09 invariants preserved)
- Relevant CVR suites unchanged / green

## Performance

Documented inventory size for demo/measurement: **n = 12** assets (fixture). Wall-clock for one claim×12 assets is recorded in CLI/`performance.durationMs`; CI bound `< 5000 ms`.

## Non-claims / limitations

- Does **not** declare production vulnerabilities or organizational exposure.
- `POTENTIAL_APPLICABILITY` is not a confirmed practical exploitability finding.
- Does not perform automated cryptographic replacement or migration.
- Does not modify historical assurance verdicts or CRI-00 dispositions.
- Does not claim third-party certification.
- Independent review required before any closure declaration.
