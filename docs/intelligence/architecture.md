# Cryptographic Vulnerability Intelligence — Architecture

**Package:** `0.1.0` · **Module:** `intelligence/`  
**Baseline:** current `main` HEAD (verified at implementation time).  
**Principle:** Research ingestion ≠ scientific validation ≠ organizational exposure ≠ risk priority.

## Pipeline

```text
Research Sources (allowlisted registry)
      → Source Ingestion (local fixtures / future remote adapters)
      → Source Authenticity & Provenance (hash, timestamps, publication type)
      → Research Finding Extraction (normalize claims)
      → Cryptographic Claim Normalization
      → Algorithm & Assumption Mapping (knowledge registry)
      → Applicability Analysis (conditions + parameter sets)
      → Inventory Impact Matching (discovery CryptographicAsset)
      → Evidence & Exposure Assessment
      → Risk & Priority Evaluation (explainable tiers)
      → Migration Recommendations (decision support only)
      → Verification & Reassessment (history preserved)
```

Each stage is an independently testable module under `intelligence/`. There is no monolithic research-to-risk function.

## Components

| Module | Responsibility |
|--------|----------------|
| `sources/registry.ts` | Explicit source allowlist |
| `sources/adapter.ts` | Provider-neutral adapter contract |
| `sources/local-fixture.ts` | Local JSON ingestion + path/SSRF guards |
| `ingest.ts` | Multi-adapter ingest, dedupe, deny remote URLs |
| `normalize.ts` | Claim extraction; news/commentary skipped |
| `knowledge/registry.ts` | Primitives, assumptions, parameter sets |
| `match.ts` | Deterministic inventory matching |
| `exposure.ts` | Conservative exposure states |
| `recommend.ts` | Asset-linked recommendations + verification |
| `reassess.ts` | Revisions, retractions, historical assessments |
| `orchestrator.ts` | Stage wiring + run result |

## Reuse of discovery

Inventory matching consumes `discovery` `CryptographicAsset` records (observation kind, detection category, environment, PK vs signature fields). Intelligence does not re-scan targets or duplicate asset identity.

## Non-goals (v1)

- Automatic algorithm replacement or production config changes
- Unrestricted URL fetching / single-provider dependency
- Treating secondary news as proof of vulnerability
- FIPS validation, certification, or production-readiness claims
- Collapsing confidence, authenticity, applicability, and risk into one score

## Failure philosophy

Prefer `UNKNOWN`, `POTENTIALLY_AFFECTED`, or `REQUIRES_EXPERT_REVIEW` over unjustified `CONFIRMED_AFFECTED`.
