# CVR-01 Phase 2 — Implementation Report

**Final status:** `PHASE_2_IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`  
**Not claimed:** `VERIFIED` · `INDEPENDENTLY_VERIFIED` · `PRODUCTION_READY` · `CERTIFIED` · `FIPS_VALIDATED`

## Baseline

| Item | Value |
|---|---|
| Branch | `main` |
| Phase 1 implementation | `50cbab6` |
| Phase 1 scope decision | `87b817d` |
| Phase 2 proposal | `3074b8f` |
| Phase 2 scope approval | `8e46c73` |
| Implementation-start tip before coding | `8e46c73` |
| Package version | `0.1.0` (unchanged) |
| Phase 1 verdict | `PHASE_1_VERIFIED_WITH_LIMITATIONS` (preserved) |

## Implementation commits

| Commit | Role |
|---|---|
| `c2cbe1e` | Implementation-start authorization record |
| `0897163` | Research pipeline M1–M5 (`cvr/research/*`, types/service) |
| `0d021bc` | Milestone + adversarial tests and fixtures |
| `7d9c879` | CLI (`pqc cvr …`) |
| `8f95cad` | Documentation pack + review handoff (initial) |
| tip after lineage pin | This report’s commit SHA (see `git log -1`) |

Freeze tip for independent review: the `main` tip after the lineage-pin commit below.

Milestone markers: `PHASE_2_M1`…`M6_IMPLEMENTATION_COMPLETE` as documented per milestone file.

## Files changed (primary)

### Extended

- `cvr/types.ts` — Phase 2 enums/fields on disclosure/claim/assessment/scope
- `cvr/errors.ts` — `INGEST_REJECTED`, `EVIDENCE_INTEGRITY`, `STALE_ASSESSMENT`
- `cvr/service.ts` — enrich disclosure; mark assessment/scope stale; expert-review update
- `cvr/index.ts` — export `research` namespace
- `cli/pqc-migrate.ts` — `cvr` command group
- `package.json` — `test:cvr:phase2`, `demo:cvr:phase2`

### New

- `cvr/research/*` — registry, constants, ingest, extract, normalize, assess, scope, pipeline, demo, artifacts, index
- `cli/cvr-research.ts`
- `tests/fixtures/cvr-phase2/*`
- `tests/unit/cvr/phase2-m{1-6}-*.test.ts`
- `docs/cvr-01/phase-2/*` (this pack)

## APIs

### Reused

`CvrCaseService` / `CvrCaseStore` / history / invariants / CAS / P0.1 paths / ID helpers / Phase 1 disclosure·claim·assessment·scope entities.

### New (Phase 2)

`ingestResearchArtifact`, `verifyDisclosureArtifact`, `extractClaimsFromDisclosure`, `normalizeClaim`, `assessClaim`, `assessTechnicalScope`, `propagateDisclosureChange`, `runResearchPipeline`, `runSyntheticResearchDemo`, source registry helpers.

## Commands executed (evidence)

```text
npm run test:cvr:phase2     → 57 passed
npm run test:cvr:phase1     → 34 passed
npm run test:cvr:all        → 91 passed
npm run test:e2e-exp-01     → 10 passed
npm run test:assurance:p0-1 → 19 passed
npm run test:intelligence   → 72 passed
npm run test:cvr            → 5 passed
vitest inv-cust-inventory-custody.test.ts → 6 passed
npm run demo:cvr:phase2     → ok; ML-KEM-512 asymptotic; no org alert
```

## Failed / skipped tests

None in the Phase 2 suite. No fabricated results.

## Known limitations

1. Remote research adapters registered but **disabled** (no network ingest).
2. Extraction requires structured JSON `claims[]` — prose-only papers are not NLP-parsed into claims.
3. History hash chain remains store-boundary only (Phase 1 limitation / R2-09c observation retained).
4. Stale detection for correction uses disclosure `correctionStatus` + supersession links; no wall-clock TTL scheduler.
5. Phase 2 does not bind PASS-ADV-15 or INV-CUST as decisive gates for research authenticity (references only).

## Trust boundaries

- Authenticity ≠ scientific validity ≠ organizational exposure.
- Artifact digest verify = byte equality vs recorded digest in case store.
- No production cryptographic configuration mutation from Phase 2 commands.

## Security assumptions

Operator controls the case store filesystem; allowlisted fixture roots are trusted for *path* permission, not for scientific truth; synthetic fixtures are fictional.

## Deviations from approved proposal

None material. CLI uses suggested command shapes under `pqc cvr …`. Structured JSON fixtures stand in for paper parsers (proposal-compatible: machine-actionable claims without inventing precision).

## Explicit non-goals (not implemented)

Organizational matching/exposure/risk/migration/execution · unrestricted crawling · new integrity/custody/trust-anchor engines · certification/FIPS claims · cryptanalytic attack engines · automated proof verification.

**Frozen tip:** `d3dcb1fce5d92cd7a46cf9c97353d14fa8a78170` (verify: `git rev-parse origin/main`)
