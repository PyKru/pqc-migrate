# CBOM-EX-040 — metadata.tools XML fidelity

| Field | Value |
|---|---|
| Mission | CRI-CBOM-ENGINE-EXCELLENCE-01 |
| Cycle | **CBOM-EX-040** |
| Task | **CRCR-221** |
| Field-fidelity cycle | **`CBOM-EX-035` retained** |
| Branch | `cursor/cbom-ex-040-xml-metadata-tools-54e9` |
| Baseline | `9fbc964d6a13957899d4b3d7cfc1533d40812018` (post-#191) |
| Status | **Awaiting Coordinator IR** · never self-merge |

## Shipped

1. Parse `metadata.tools.components` (type/name/version) after serialize already emitted
2. No-invent when omitted
3. Ingest `provenance.tool` / `toolVersion` preserved after XML RT
4. Consumer matrix row + `npm run test:cbom-ex-040` + CI job

## Explicit non-scope

TRANSFORM-04 · Met seals · SoftHSM=hardware · JWKS P3 · invent · remotes/live · `maturity-exit-claims*` · field-fidelity cycle bump · metadata.component
