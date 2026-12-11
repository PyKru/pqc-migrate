# CRI-DISCOVERY-REASSESS-01 — R7 local Discovery reassessment

| Field | Value |
|---|---|
| Mission | Local one-shot Discovery→Plan (+ optional RI) reassessment without READY invent |
| CLI | `npm run pqc -- discovery reassess --path ./examples/discovery-lab` |
| Test | `npm run test:discovery-reassess` |

## Non-claims

Local reassessment ≠ continuous ingestion · never emits `CONTINUOUS_INGESTION_READY` · not production scale · ADR 0002 non-merge · planning ≠ execution · no remotes · no org CONFIRMED.

Optional `--include-ri` reuses R2 binding; risk feed still requires exact `--authorize-ri-feed YES`.
