# Research Ingestion (M1)

## Behavior

- Allowlisted sources only (`cvr/research/registry.ts`).
- Local fixture roots only for enabled sources in Phase 2 (`src-cvr-synthetic`).
- Original bytes stored under `caseDir/artifacts/{digest16}-{basename}` (immutable per digest).
- Disclosure fields: source identity, category, revision, publication/retrieval timestamps, content digest, location, content type, retrieval method, authenticity, warnings, supersession/correction.

## Security controls

- No unrestricted crawling / arbitrary outbound fetch.
- Symlink refusal; path must stay under repo + source `localRoots`.
- Max artifact size `2_000_000` bytes.
- Allowed content types: `application/json`, `text/plain`, `text/markdown`.
- Malformed JSON rejected; empty/truncated rejected.
- HTTPS is **not** treated as authenticity or scientific validity.

## API

- `ingestResearchArtifact(service, store, caseId, input, { repoRoot })`
- `verifyDisclosureArtifact(store, caseId, disclosureId)`

## Status

`PHASE_2_M1_IMPLEMENTATION_COMPLETE`
