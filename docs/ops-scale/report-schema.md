# Scale Validation — Report Schema

**Self-check:** **NOT APPROVED** — tip honesty land (docs sync); store IR disposition **PASS** ([`independent-review.md`](./independent-review.md)). Production scale not established.

Produced by `runScaleValidation(input)` in `cri/scale-validation.ts`.

```json
{
  "reportId": "scale-report-…",
  "status": "SCALE_VALIDATION_PRODUCT_SLICE_IMPLEMENTED_PENDING_INDEPENDENT_REVIEW",
  "baselineProductPin": "944612e…",
  "tiers": [
    {
      "tierId": "T0-smoke",
      "outcome": "PASS",
      "metrics": {
        "sourcesIngested": 1,
        "sourcesCreated": 1,
        "reconcileStatus": "COMPLETED",
        "wallClockMs": 42,
        "authoritativeCurrent": false
      },
      "runId": "scale-tier-…"
    }
  ],
  "overallOutcome": "PASS",
  "nonClaims": ["not_production_scale_established", "…"],
  "productionScaleClaim": null,
  "distinctFromBench03": true
}
```

## Honesty fields

| Field | Rule |
|---|---|
| `productionScaleClaim` | Always `null` |
| `status` | Pending independent review — not a readiness seal |
| `distinctFromBench03` | Always `true` |
| `authoritativeCurrent` | May be `false` when no ACTIVE impacts exist (honest) |
