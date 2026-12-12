# CBOM property-bag gold contract (CBOM-EX-010)

## Purpose

Score **B→wire** namespaced property bags for labeled collectors without inventing unsupported precision across the full collector registry, and without treating CycloneDX as the domain model.

## Seed coverage

| Collectors | Fixture | Expected | Cycle |
|---|---|---|---|
| `certificates` · `tls-endpoint` | [`fixtures/cert-tls-pair-v1.json`](./fixtures/cert-tls-pair-v1.json) | [`expected/cert-tls-pair-v1.json`](./expected/cert-tls-pair-v1.json) | EX-005 (retained) |
| `ssh` · `tls-config` | [`fixtures/ssh-tls-config-pair-v1.json`](./fixtures/ssh-tls-config-pair-v1.json) | [`expected/ssh-tls-config-pair-v1.json`](./expected/ssh-tls-config-pair-v1.json) | EX-008 (retained) |
| `source-code` · `dependencies` | [`fixtures/source-deps-pair-v1.json`](./fixtures/source-deps-pair-v1.json) | [`expected/source-deps-pair-v1.json`](./expected/source-deps-pair-v1.json) | **EX-010** |

Harness: `bench/cbom-property-bag-gold.ts` · cycle id **CBOM-EX-010**.

EX-008/EX-010 deliberately score **wire assetType coarseness**: Model B types (`ssh-host-key`, `configuration`, `source-reference`, `dependency`) map to CycloneDX `algorithm` — gold locks namespaced props (`pqcmigrate:discoverySources`, roles, evidence slots), not inventing a richer CycloneDX assetType. Source/deps gold does **not** claim runtime cryptographic use.

## Scoring rules

1. Expand slim inventory fixture → Model B `DiscoveryRunResult`.
2. Emit CBOM via `discoveryInventoryToCbom` (living bridge — read-only dependency).
3. For each expected asset:
   - `wireAssetType` must match `cryptoProperties.assetType`
   - `requiredExact` prop name→value bijection on component properties
   - `requiredPresent` props must exist (any non-empty value)
   - `forbiddenExact` props must be absent (value `*` = any value forbidden)
   - `requiredDependsOnContains` ⊆ `dependencies[].dependsOn` for that bom-ref
   - evidence slot count ≥ `minEvidenceSlots` (indexed `pqcmigrate:evidence.{i}.*`)
4. Export JSON must not match `globalForbiddenPatterns` (private key PEM).

## Explicit non-claims

- Not complete for remaining collectors (pkcs12, jwks, nginx-tls, apache-tls, passive-network).
- Does **not** invent COLLECT-05 slots on living `real-discovery-cbom`.
- Does **not** claim source/deps observations equal live runtime cryptographic use.
- Tip honesty land **NOT APPROVED** · independent tooling **NE** · SoftHSM≠hardware · ADR 0002 **NOT_IMPLEMENTED**.
- Not Model B reconstruct from ingest DTO (that remains a separate gap).
