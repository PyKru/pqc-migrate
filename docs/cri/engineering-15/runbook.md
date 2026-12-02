# ENG-15 Operator Runbook — Reconciliation & Freshness

## Roles

| Role | Allowed | Denied |
|---|---|---|
| `reconcile_operator` | inspect status, run reconcile, export reports | claim mutation, history rewrite |
| `research_reviewer` + `--authorize YES_RESEARCH_MUTATION` | claim correction, reconcile | silent history rewrite |
| unauthenticated | none of the above mutating ops | — |

## Typical workflow

```bash
# 1. Inspect freshness (never trust ACTIVE alone)
npx tsx cli/pqc-migrate.ts cri status --store <dir>
npx tsx cli/pqc-migrate.ts cri reconcile-status --store <dir>
npx tsx cli/pqc-migrate.ts cri reconcile-stale --store <dir>

# 2. Reconcile a scope
npx tsx cli/pqc-migrate.ts cri reconcile-impact --store <dir> \
  --role reconcile_operator --actor ops-desk-1 \
  [--claim <id>] [--asset <id>]

# 3. Inspect run
npx tsx cli/pqc-migrate.ts cri reconcile-show --store <dir> --run <runId>
npx tsx cli/pqc-migrate.ts cri reconcile-report --store <dir> --run <runId>

# 4. Reassess invalidated impacts (requires inventory)
npx tsx cli/pqc-migrate.ts cri reconcile-awaiting --store <dir>
npx tsx cli/pqc-migrate.ts cri reassess-impact --store <dir> --inventory <path> [--claim <id>]
```

## Interpreting freshness

| Label | Operator action |
|---|---|
| `RECONCILED` | May treat as current **for the watermarked scope only** |
| `KNOWN_STALE` | Run reconcile; expect invalidation; then reassess |
| `RECONCILIATION_REQUIRED` | Freshness unknown — **do not present as current** |
| `AWAITING_REASSESSMENT` | Run `reassess-impact` before any confirmed applicability |
| `UNKNOWN` / `FAILED` / `INCOMPLETE` | Investigate; do not advance decisions |

`authoritativeCurrent=true` only when every ACTIVE impact is `RECONCILED`.

## Failure handling

- Failed/incomplete reconcile → watermark unchanged; prior history retained.
- Concurrent reconcile → second run refused while lock held; retry after completion.
- Do not use `--legacy-heal` for operator workflows (heal only; no watermark).
- Never replay an old run to “restore” confirmations — use reassessment.

## Beyond cadence docs (OPS-HARDEN)

Operator-invoked cadence / ops monitoring (not a continuous ingest daemon):

```bash
npx tsx cli/pqc-migrate.ts cri ops-monitor --store <dir>
npx tsx cli/pqc-migrate.ts cri cadence-status --store <dir>
npx tsx cli/pqc-migrate.ts cri cadence-ack --store <dir> --role reconcile_operator --actor ops-desk-1
```

See [`../ops-hardening/`](../ops-hardening/).

## Out of scope

Continuous ingestion, auto migration, Phase 3 exposure, CRI-00 disposition.
