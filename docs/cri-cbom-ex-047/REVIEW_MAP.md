# Review map — CBOM-EX-047

| Field | Value |
|---|---|
| Scope | Component supplier XML RT (name/url) |
| Cycle | Field-fidelity remains **CBOM-EX-035** |
| Exit 5 / 6 | **Exit 5 Not Met** · **Exit 6 Not Met** |
| SoftHSM | SoftHSM ≠ hardware |
| No invent | Omit when absent / whitespace-only |

## Review order

1. Honesty — Met hard-false · SoftHSM≠hardware · no consumer certified invent
2. Types — `CbomOrganizationalEntity` subset
3. XML emit/parse + unit RT
4. Matrix ST row · not DT/CBOMkit Pass
