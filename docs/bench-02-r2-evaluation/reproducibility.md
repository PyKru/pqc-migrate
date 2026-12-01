# BENCH-02-R2 Reproducibility

## 1. Environment

- Product baseline worktree: `/tmp/cri-bench02-944612e` @ `944612e`  
- Evaluation harness: `docs/bench-02-r2-evaluation/harness/build-corpus-and-evaluate.ts`  
- Original BENCH-02 / R1 trees: untouched  

## 2. Reproduce

```bash
git worktree add /tmp/cri-bench02-944612e 944612e66ba69ae9fc86ec8150266f7699b35a7b
export CRI_BENCH02_BASELINE=/tmp/cri-bench02-944612e
npx tsx docs/bench-02-r2-evaluation/harness/build-corpus-and-evaluate.ts
# Verify SHA256SUMS.json against written corpus/label/protocol files
```

**Note:** Re-running regenerates `labeledAt` timestamps inside provisional labels and therefore changes label-file hashes. For bit-identical audit, use the published frozen JSON + `SHA256SUMS.json` as authoritative and treat harness re-runs as regenerating a new label version unless timestamps are pinned.

## 3. Traceability

Every `metrics.json` aggregate traces to `case-results.json` rows with `caseId`, `sourceId`, `clusterId`, `split`.

## 4. Separation

| Artifact | Path |
|---|---|
| Cases | `corpus/primary-cases.json` |
| Dev provisional labels | `corpus/provisional-gold-labels.json` |
| Sealed holdout labels | `holdout/sealed-holdout-labels.json` |
| Results | `case-results.json` |
| Metrics | `metrics.json` |
| Manifest | `SHA256SUMS.json` |
