# CRI-COLLECT-05 — Implementation report

| Field | Value |
|---|---|
| Task | CRI-COLLECT-05 / CRCR-71 |
| Baseline | `6bb22eafd0a537429f4f763e13d087411e44833f` |
| Nature | Engineering-only CBOM bridge aggregation |

## What changed

| Module | Change |
|---|---|
| `capabilities/discovery/cbom-aggregation.ts` | **New** — deterministic evidence ordering, per-evidence property emission, evidence-backed `dependsOn` |
| `capabilities/discovery/cbom-bridge.ts` | Removed first-row `break` + `Math.max` confidence; wires aggregation; sorts components; metadata `pqcmigrate:cbomAggregation=CRI-COLLECT-05` |
| `discovery/cbom-bridge.ts` | Compatibility re-exports for aggregation helpers |
| `cli/pqc-migrate.ts` | `--preserve-evidence` (default on); refuse `--no-preserve-evidence`; `cbom from-inventory` |
| Collector CBOM pointer unit tests | Assert indexed `pqcmigrate:evidence.{i}.*` props |

## Pipeline behavior (C–E)

1. **All eligible observations** — every `asset.evidence` row becomes a slot (bridged or not).
2. **Multi-collector** — collector id is per-slot; no stop after first bridged provenance.
3. **No silent discard** — unbridged rows emit `bridged=false` without invented trust class.
4. **No metadata collapse** — confidence bands stay per-slot; asset-level max/`confidenceBand` join removed.
5. **No confidence elevation** — `confidencePolicy=per-evidence-only`.
6. **Deterministic IDs/ordering** — evidence sort tuple (§3 contract); components/deps by `bom-ref`.
7. **Relationships** — only `relatedAssetIds` + `signatureAlgorithmRef` when targets exist; no static-config→runtime inference.

## Schema analysis

Stayed on CycloneDX **1.6** namespaced properties. Rejected schema version bump and deferred `declarations.evidence` / `component.evidence.occurrences` (see contract §8).

## CLI

```bash
npm run pqc -- discovery run --path ./examples/discovery-lab \
  --collectors certificates,ssh,kubernetes-tls,tls-config \
  --out /tmp/inv.json --preserve-evidence

npm run pqc -- cbom from-inventory --file /tmp/inv.json --out /tmp/inv.cbom.json
npm run pqc -- cbom validate --file /tmp/inv.cbom.json --schema
```

`--no-preserve-evidence` exits non-zero (cannot re-open CL-06).

## Non-claims

No CRI-00 / Phase 3 / BENCH-03/04 / Model A·B merge / continuous-ingestion / certification / live API work.
