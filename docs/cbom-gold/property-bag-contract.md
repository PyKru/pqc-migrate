# CBOM property-bag gold contract (CBOM-EX-005)

## Purpose

Score **B→wire** namespaced property bags for labeled collectors without inventing unsupported precision across the full collector registry, and without treating CycloneDX as the domain model.

## Seed coverage (this cycle)

| Collectors | Fixture | Expected |
|---|---|---|
| `certificates` · `tls-endpoint` | [`fixtures/cert-tls-pair-v1.json`](./fixtures/cert-tls-pair-v1.json) | [`expected/cert-tls-pair-v1.json`](./expected/cert-tls-pair-v1.json) |

Harness: `bench/cbom-property-bag-gold.ts` · cycle id **CBOM-EX-005**.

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

- Not complete for remaining collectors (pkcs12, jwks, source-code, dependencies, ssh, kubernetes-tls, tls-config, apache-tls, passive-network).
- Does **not** invent COLLECT-05 slots on living `real-discovery-cbom`.
- Tip honesty land **NOT APPROVED** · independent tooling **NE** · SoftHSM≠hardware · ADR 0002 **NOT_IMPLEMENTED**.
- Not Model B reconstruct from ingest DTO (that remains a separate gap).
