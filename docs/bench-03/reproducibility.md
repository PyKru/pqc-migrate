# BENCH-03 Reproducibility

## Environment

Pin before runs (recorded in `environment-freeze.json`):

- Product baseline: `982bb6d46235cc8751253de6e4864e35007fc4c9` (`origin/main` at implementation)  
- Schema: `cri-srm-1.6.0`  
- Historical scientific tip retained in gate evidence: `944612e`  
- Node: see freeze file  

## Reproduce

```bash
git checkout <bench-03-tip>
npm ci
npm run bench:03 -- --tiers=SMOKE
npm run bench:03 -- --tiers=T1,T2,T3
```

Verify `SHA256SUMS.json` against regenerated artifacts. Timestamps inside result JSON change on re-run; treat published `results/` + sums as the sealed LAB snapshot for review, and treat re-runs as a new measurement generation unless timestamps are pinned.

## Evidence separation

| Class | Path |
|---|---|
| LAB scale (this track) | `docs/bench-03/` |
| Scientific BENCH-02* | `docs/bench-02-*` — untouched; holdout `NOT_SEALED` |
