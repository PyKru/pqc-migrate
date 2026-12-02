# Cadence monitoring (operator-invoked)

Companion to ENG-17 [`ownership-and-cadence.md`](../engineering-17/ownership-and-cadence.md). This document describes **productized** monitoring — not a replacement for named human ownership.

## Default floor

**24 hours** (pilot operating day) since last successful reconciliation watermark **or** a recorded no-mutation ack.

Absence of mutation traffic **never** proves scientific currency (ENG-15/16). The floor exists because there is still **no** continuous ingest / reconcile daemon.

## CLI

```bash
# Combined freshness + cadence + lock posture
npx tsx cli/pqc-migrate.ts cri ops-monitor --store <dir>

# Cadence only
npx tsx cli/pqc-migrate.ts cri cadence-status --store <dir> [--floor-ms 86400000]

# Daily no-mutation note (requires authoritative-current when ACTIVE impacts exist)
npx tsx cli/pqc-migrate.ts cri cadence-ack --store <dir> \
  --role reconcile_operator --actor ops-desk-1 \
  [--note "no mutations; status still RECONCILED"]
```

## Verdicts

| Verdict | Meaning |
|---|---|
| `CADENCE_OK` | Successful watermark within floor |
| `ACK_COVERS_FLOOR` | No-mutation ack covers floor (watermark may be older) |
| `CADENCE_BREACH` | Coverage older than floor — reconcile or ack before readout |
| `CADENCE_UNKNOWN` | No watermark and no ack |
| `RECONCILIATION_IN_PROGRESS` | In-store lock held — do not treat as current |

## Relation to continuous ingest

Recording cadence acks or running `ops-monitor` on a timer **is not** CONTINUOUS-INGEST authorization. Continuous research-source feeds remain gated under `docs/ops-auth/`.
