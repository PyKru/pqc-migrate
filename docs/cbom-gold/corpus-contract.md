# CBOM gold corpus contract (M1 seed)

## Purpose

Define how CRI measures **cryptographic inventory / CBOM quality** without letting CycloneDX replace the domain model, and without inventing precision scores that fixtures cannot support.

## Scoring paths (must be named)

| Path | Domain input | Wire output | What gold may score |
|---|---|---|---|
| **B→wire** | Model B `DiscoveryRunResult` | `discoveryInventoryToCbom` | Per-evidence props, observationKind, private-keys-never, bom-ref stability, 1.7 fields when applicable |
| **A→wire** | Model A estate discovery | `exportCbom` | Estate semantic checks; separate from B→wire |
| **Wire→DTO** | CBOM document | `ingestCbom` → `CbomIngestedAsset` | bom-ref round-trip, fail-closed unsupported/malformed — **not** full Model B reconstruct |

Gold metrics must declare which path they use. Mixing paths without labeling is a process failure.

## Seed corpora (CBOM-EX-012)

1. **Interop seed** — `docs/bench-04/fixtures/*` (7 living fixtures). Metrics + **full** `fixtureExpectations` bijection with `fixture-manifest.json` (closes L-PARTIAL-EXPECTATIONS).
2. **Discovery accuracy seed** — `tests/fixtures/discovery-accuracy/v1/` (source/deps precision/recall only). **Not** CBOM field-fidelity gold.
3. **Identity/evidence contract** — `docs/cbom-gold/identity-evidence-contract.md` (coverage rules; honest about `real-discovery-cbom` lacking COLLECT-05 slots).
4. **Property-bag gold seed** — `docs/cbom-gold/fixtures/` + `expected/` for **`certificates` + `tls-endpoint` + `ssh` + `tls-config` + `source-code` + `dependencies` + `apache-tls` + `kubernetes-tls` + `pkcs12` + `passive-network` + synthetic `collect05-multi-slot-v1`** (`property-bag-contract.md`; harness `bench/cbom-property-bag-gold.ts`). No `nginx-tls` invent (collector absent). JWKS property-bag gold remains gap (Phase 3 STOPPED).

## Explicit gaps (do not invent)

- Remaining collectors lack labeled **CBOM property-bag** gold (**jwks** only — Phase 3 STOPPED / no reopen).
- Living `real-discovery-cbom` still lacks COLLECT-05 slots (do not invent). Synthetic multi-slot gold is `collect05-multi-slot-v1` (EX-016).
- Independent tooling compatibility remains **NE**.
- Tip honesty land remains **NOT APPROVED**.

## Future expansion (authorized later)

Extend `docs/cbom-gold/expected/` + `fixtures/` to remaining collectors one evidence-backed slice at a time. Expansion must not outrun evidence quality (strategic protect #1).

## Non-claims

- Not industry certification
- Not third-party CycloneDX CLI CI pin
- Not CONTINUOUS_INGESTION_READY
- Not SoftHSM=hardware
- Not Model A/B merge
