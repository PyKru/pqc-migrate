# Passive performance report

## Methodology

Synthetic lab fixtures (~10–20 records). Not an enterprise-scale benchmark.

## Bounds (v1)

| Limit | Default |
|-------|---------|
| maxFileBytes | 2_000_000 (scope) |
| maxPassiveRecords | 50_000 |
| max line length | 64_000 |
| max files per root walk | 500 |
| directory depth | 8 |

Streaming is line-oriented JSONL; full files are read under `maxFileBytes` (bounded batch).

**Do not claim enterprise PPS from this fixture size.**
