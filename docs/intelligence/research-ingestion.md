# Research ingestion

## Contract

`ResearchSourceAdapter.fetchUpdates(cursor?) → ResearchSourceResult`

v1 ships `createLocalFixtureAdapter` for allowlisted local JSON under registered roots.

## Provenance retained

- Source URL/path, organization/author, publication/update dates
- Retrieval timestamp, document version, content SHA-256
- Authenticity (`ALLOWLISTED_LOCAL` / …), parser version
- Secondary-reporting flag, supersedes / supersededBy

## Security controls

- Explicit source registry (no open proxy)
- Path containment under repo roots
- Max document size (`MAX_DOCUMENT_BYTES`)
- Malformed JSON → structured failure (run continues)
- Duplicate content-hash detection
- `assertNoArbitraryUrlFetch` / remote URL denial in ingest
- Remote authoritative sources registered but **disabled** until dedicated adapters ship

## Ingestion ≠ validation

A successfully ingested document is not a verified vulnerability.
