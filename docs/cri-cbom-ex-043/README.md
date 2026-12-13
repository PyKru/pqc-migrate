# CBOM-EX-043 — evidenceReference Wire→DTO fidelity

| Field | Value |
|---|---|
| Mission | CRI-CBOM-ENGINE-EXCELLENCE-01 |
| Cycle | **CBOM-EX-043** |
| Task | **CRCR-227** |
| Field-fidelity cycle | **`CBOM-EX-035` retained** |
| Branch | `cursor/cbom-ex-043-evidence-reference-wire-dto-54e9` |
| Baseline | `1bca93fc2eb82e3fd7ec90a03229156051101f4b` (post-#197) |
| Status | **Awaiting Coordinator IR** · never self-merge |

## Shipped

1. Field-fidelity axis `evidenceReference` (externalReferences[0].url / evidence-reference prop)
2. No invent tls:// URL when wire omits — bom-ref fallback only
3. Complements EX-038 XML externalReferences RT
4. Consumer matrix row + `npm run test:cbom-ex-043` + CI job

## Explicit non-scope

TRANSFORM-04 · Met seals · SoftHSM=hardware · JWKS P3 · invent · remotes/live · `maturity-exit-claims*` · field-fidelity cycle bump
