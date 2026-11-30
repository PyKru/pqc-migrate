# Research source registry

Sources are explicit. Arbitrary URLs cannot be fetched.

## Registered sources (v1)

| ID | Type | Enabled | Notes |
|----|------|---------|-------|
| `src-local-synthetic` | synthetic-lab | yes | Local fixtures only; all content labeled synthetic |
| `src-nist-csrc` | standards-advisory | **no** | Hosts allowlisted for future remote adapter |
| `src-cisa` | government-guidance | **no** | Future |
| `src-nvd` | vulnerability-database | **no** | Future |
| `src-iacr-eprint` | academic-cryptanalysis | **no** | Future |

## Publication types

`original-research` · `standards-notice` · `security-advisory` · `cve` · `commentary` · `news` · `correction` · `retraction` · `synthetic`

News and commentary are ingested for provenance awareness but **never** become verified cryptographic claims.

## Adding a source

1. Register in `intelligence/sources/registry.ts` with hosts and/or local roots.
2. Implement a `ResearchSourceAdapter`.
3. Keep the source disabled until SSRF, size, timeout, and redirect controls are tested.
