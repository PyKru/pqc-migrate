# CBOM-EX-039 — component description Wire→DTO fidelity

| Field | Value |
|---|---|
| Mission | CRI-CBOM-ENGINE-EXCELLENCE-01 |
| Cycle | **CBOM-EX-039** |
| Task | **CRCR-219** |
| Field-fidelity cycle | **`CBOM-EX-035` retained** |
| Branch | `cursor/cbom-ex-039-description-wire-dto-54e9` |
| Baseline | `f5649a86ade5c50a6e45f13f355b889bba78dddb` (post-#189) |
| Status | **Awaiting Coordinator IR** · never self-merge |

## Shipped

1. Typed ingest `CbomIngestedAsset.description` from wire `component.description`
2. Field-fidelity `description` axis (presence + no-invent)
3. Consumer matrix row + `npm run test:cbom-ex-039` + CI job

## Explicit non-scope

TRANSFORM-04 · Met seals · SoftHSM=hardware · JWKS P3 · invent · remotes/live · `maturity-exit-claims*` · field-fidelity cycle bump
