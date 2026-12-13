# CBOM-EX-038 — component externalReferences XML fidelity

| Field | Value |
|---|---|
| Mission | CRI-CBOM-ENGINE-EXCELLENCE-01 |
| Cycle | **CBOM-EX-038** (XML lock id) |
| Field-fidelity cycle | **`CBOM-EX-035`** retained (scorer untouched — no bump) |
| Branch | `cursor/cbom-ex-038-xml-external-refs-54e9` |
| Baseline | `origin/main` post-#187 `4091be113f53c97b7f0c12d7ebf8ebca7d717a0e` |
| Status | **Awaiting Coordinator IR** · never self-merge |

## Shipped

1. Component `externalReferences` XML serialize+parse (type/url/comment subset)
2. No-invent when wire omits externalReferences
3. Ingest `evidenceReference` preserves URL after XML RT
4. Consumer matrix row + `npm run test:cbom-ex-038` + CI job

## Explicit non-scope

TRANSFORM-04 · Exit 5/6 Met · SoftHSM=hardware · JWKS P3 · invent · remotes/live · field-fidelity cycle bump · SSO/K8s/dashboard · reference hashes/properties
