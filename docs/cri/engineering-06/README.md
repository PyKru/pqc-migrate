# CRI-ENGINEERING-06 — Mathematical Foundation & Attack Complexity Analysis

| Field | Value |
|---|---|
| Assignment | `CRI-ENGINEERING-06` |
| Parent gate | CRI-ENGINEERING-05 High findings closed (`VERIFIED_WITH_LIMITATIONS`) |
| Status | **`CRI_FOUNDATION_AND_COMPLEXITY_ANALYSIS_IMPLEMENTED_PENDING_REVIEW`** |
| Schema | `cri-srm-1.2.0` |
| Module | [`cri/`](../../../cri/) |
| Hard boundaries | No CRI-00 changes · No Phase 3 · No assurance-verdict edits · No auto vuln / migration |

## What shipped

### CRI-01 — richer mathematical-foundation analysis

- Foundation taxonomy class codes (`IF`, `FF_DL`, `EC_DL`, `LATTICE`, `CODE`, `MQ`, `HASH`, `ISOGENY`, `SYM`, `OTHER`)
- `AlgebraicStructure` entities bound to ML-KEM parameter sets (ring degree / module rank)
- `analyzeMathematicalFoundation()` — construction → assumption → problem family → foundation chain
- Mandatory discriminations: structured vs unstructured; Module-LWE vs Ring-LWE vs LWE; fixed-degree/varying-rank scaling
- Gap detection when claimed family text (e.g. CIRG “Ring-LWE”) differs from bound Module-LWE

### CRI-02 — richer attack-complexity analysis

- Enriched `ComplexityResult` (`asymptotic` / `concrete` flags, cost classes, reduction kind)
- `analyzeAttackComplexity()` dossier with comparability guards:
  - asymptotic ↛ concrete
  - classical ↛ quantum (without joint model)
  - favorable quantum assumptions retained; not established fact
  - conflicting estimates → `DISPUTED` (no auto-winner)
- `recordComplexityResult()` refuses dual asymptotic+concrete records

### CLI

```bash
npm run test:cri
npm run demo:cri:cirg
npx tsx cli/pqc-migrate.ts cri foundation --store .cri-store/x --parameter-set srm-ps-mlkem-512-v1 --claimed-family Ring-LWE
npx tsx cli/pqc-migrate.ts cri complexity --store .cri-store/cirg --claim <claim-id>
```

CIRG e2e stages now include `MathematicalFoundationAnalysis` and `AttackComplexityAssessment`.

## Explicit non-claims

- Not independent mathematical validation of CIRG/Anthropic results
- Not organizational exposure, vulnerability declaration, or Phase 3
- Not CRI-00 residual disposition progress
- Taxonomy/mapping metadata ≠ security evaluation

## Reproduce

```bash
npm run test:cri
npm run demo:cri:cirg
```
