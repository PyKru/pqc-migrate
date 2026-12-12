# CBOM-EX-037 — component description XML fidelity

| Field | Value |
|---|---|
| Mission | CBOM excellence micro-slice (post-#165) |
| Focus | Component `description` XML serialize+parse round-trip + no-invent |
| SoT | Origin `krutik-shah/pqc-migrate` |
| Baseline | `origin/main` after #165 (`11648a3…`) |
| Delivery | **One** coherent PR — never self-merge |
| Status | **Awaiting Coordinator IR** |
| Not | TRANSFORM-04 · Exit 5/6 Met · SoftHSM=hardware |

## Honesty

- Does **not** claim CycloneDX is the internal domain model.
- Does **not** invent description when wire omits it.
- Field-fidelity cycle remains `CBOM-EX-035` (this slice is XML lock, like EX-036).
- Exits 5–6 Met seals stay hard-false (untouched).

See [REVIEW_MAP.md](./REVIEW_MAP.md).
