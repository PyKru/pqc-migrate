# CRI-DISCOVERY-PKCS12-01 Phase B — Implementation Report

| Field | Value |
|---|---|
| Mission | `CRI-DISCOVERY-PKCS12-01` Phase B |
| Baseline | `b51c13b550bb373910a3f80a678c6d143dc9f2a7` |
| Branch | `cursor/discovery-pkcs12-01-phase-b-e5a7` |
| Tip SHA | `a38ae22d4ffd3ef5d09263513da20a703f7600f0` |
| IR status | **Not VERIFIED** — grant authorized coding only |

## Product surfaces

| Surface | Path |
|---|---|
| Collector | `discovery/collectors/pkcs12.ts` |
| Parse helper (pinned) | `discovery/collectors/pkcs12-parse.ts` |
| Provenance Option A | `capabilities/discovery/pkcs12-provenance.ts` |
| Registry | `capabilities/discovery/orchestrator.ts` + `scope.ts` defaultCollectors |
| Conformance | `discovery/conformance/matrix.ts`, `adapters/registry.ts`, `run.ts`, `inventory.ts` |
| Fixtures | `discovery/conformance/adapters/pkcs12-fixtures.ts` (runtime-generated; `*.p12` gitignored) |
| Tests | `tests/unit/discovery-engine/pkcs12-discovery-01.test.ts`, `pkcs12-collection-source-kind.test.ts` |
| Deps | `package.json` exact `pkijs@4.0.1`, `asn1js@4.1.0` |

## Editorial

- L1: `docs/cri-discovery-pkcs12-01-phase-a/bag-classification.md` unknown-bag row aligned to IR-O5 strict refuse (no partial cert emit).

## Canaries covered in tests

AC-P12-01…04, 06–11, 13, 15, 18–20 + gate §8 B64/HEX/RAW/password markers via C6.

Deferred with JKS: AC-P12-05 (provider), AC-P12-16/17.

## Holds / non-claims (unchanged)

JWKS retained in queue · no live cloud/OIDC · no Model A/B merge · no assurance invent · no hold changes · no historical verdict rewrites · no auto key/cert replacement.
