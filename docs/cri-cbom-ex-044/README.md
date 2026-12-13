# CBOM-EX-044 — certificateFileExtension Wire→DTO fidelity

| Field | Value |
|---|---|
| Mission | CRI-CBOM-ENGINE-EXCELLENCE-01 |
| Cycle | **CBOM-EX-044** |
| Task | **CRCR-229** |
| Field-fidelity cycle | **`CBOM-EX-035` retained** |
| Branch | `cursor/cbom-ex-044-cert-file-extension-wire-dto-54e9` |
| Baseline | `022d85b73ca8f500338a02505a77565c43a89584` (post-#199) |
| Status | **Awaiting Coordinator IR** · never self-merge |

## Shipped

1. Ingest DTO `certificateFileExtension` (prefer over deprecated `certificateExtension`)
2. Field-fidelity axis (cycle stays EX-035)
3. Estate export emits when source path evidences extension
4. Consumer matrix row + `npm run test:cbom-ex-044` + CI job

## Explicit non-scope

TRANSFORM-04 · Met seals · SoftHSM=hardware · JWKS P3 · invent · remotes/live · `maturity-exit-claims*` · field-fidelity cycle bump
