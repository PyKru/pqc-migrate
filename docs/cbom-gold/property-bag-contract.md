# CBOM property-bag gold contract (CBOM-EX-016)

## Purpose

Score **B→wire** namespaced property bags for labeled collectors without inventing unsupported precision across the full collector registry, and without treating CycloneDX as the domain model.

## Seed coverage

| Collectors | Fixture | Expected | Cycle |
|---|---|---|---|
| `certificates` · `tls-endpoint` | [`fixtures/cert-tls-pair-v1.json`](./fixtures/cert-tls-pair-v1.json) | [`expected/cert-tls-pair-v1.json`](./expected/cert-tls-pair-v1.json) | EX-005 (retained) |
| `ssh` · `tls-config` | [`fixtures/ssh-tls-config-pair-v1.json`](./fixtures/ssh-tls-config-pair-v1.json) | [`expected/ssh-tls-config-pair-v1.json`](./expected/ssh-tls-config-pair-v1.json) | EX-008 (retained) |
| `source-code` · `dependencies` | [`fixtures/source-deps-pair-v1.json`](./fixtures/source-deps-pair-v1.json) | [`expected/source-deps-pair-v1.json`](./expected/source-deps-pair-v1.json) | EX-010 (retained) |
| `apache-tls` · `kubernetes-tls` | [`fixtures/apache-k8s-tls-pair-v1.json`](./fixtures/apache-k8s-tls-pair-v1.json) | [`expected/apache-k8s-tls-pair-v1.json`](./expected/apache-k8s-tls-pair-v1.json) | EX-012 (retained) |
| `pkcs12` · `passive-network` | [`fixtures/pkcs12-passive-pair-v1.json`](./fixtures/pkcs12-passive-pair-v1.json) | [`expected/pkcs12-passive-pair-v1.json`](./expected/pkcs12-passive-pair-v1.json) | EX-014 (retained) |
| `certificates` · `pkcs12` (multi-slot) | [`fixtures/collect05-multi-slot-v1.json`](./fixtures/collect05-multi-slot-v1.json) | [`expected/collect05-multi-slot-v1.json`](./expected/collect05-multi-slot-v1.json) | **EX-016** |

Harness: `bench/cbom-property-bag-gold.ts` · cycle id **CBOM-EX-016**.

Wire coarseness: Model B `configuration` / `source-reference` / `dependency` / `ssh-host-key` → CycloneDX `algorithm`; certificates remain `certificate`; `tls-endpoint` → `protocol`. Gold locks namespaced props + evidence slots. There is **no** `nginx-tls` collector in the registry (nginx files are covered by `tls-config`); do not invent one. Kubernetes-tls gold is filesystem-manifest only — not live cluster auth. Passive-network gold is **local passive telemetry only** — not live capture, not TLS decryption, not runtime-estate proof. PKCS#12 gold scores **public certBag** extract only — never private/secret key export. EX-016 adds a **synthetic** COLLECT-05 multi-slot fixture (`evidenceCount=2`) — it does **not** invent slots on living `real-discovery-cbom`.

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

- Not complete for remaining collectors (**jwks** only — Phase 3 STOPPED / no JWKS reopen).
- Does **not** invent a `nginx-tls` collector.
- Does **not** invent COLLECT-05 slots on living `real-discovery-cbom` (synthetic multi-slot is a separate labeled fixture).
- Does **not** claim live K8s/cloud API collection, live capture, or runtime use.
- Does **not** export private/secret key material from PKCS#12.
- Tip honesty land **NOT APPROVED** · independent tooling **NE** · SoftHSM≠hardware · ADR 0002 **NOT_IMPLEMENTED**.
- Not Model B reconstruct from ingest DTO (that remains a separate gap).
