# Architecture trace — exposure decision chain

## Pipeline stages (implemented)

```text
Collectors (discovery/collectors/* + passive-network)
  → DiscoveryObservation / CryptographicAsset drafts
  → deduplicateAssets (identity.ts)
  → DiscoveryRunResult inventory (+ optional CBOM)
  → [optional] verifyPassiveArtifactManifest / verifyPassiveInventoryArtifacts
  → Research ingest/normalize (intelligence/ingest.ts, normalize.ts)
  → matchFindingsToInventory (match.ts)
  → assessExposures (exposure.ts)
  → generateRecommendations (recommend.ts)
  → [optional] reassessAgainstInventory (reassess.ts)
  → Migration readiness/assurance (migration/*) — separate binding surface
```

## Observation kinds (actual enum)

`DIRECTLY_OBSERVED` | `PARSED_FROM_CONFIGURATION` | `PARSED_FROM_SOURCE` | `PARSED_FROM_TELEMETRY` | `INFERRED` | `UNKNOWN`

Source detection categories further qualify source-code matches (`COMMENT_MATCH` … `RUNTIME_USAGE_CONFIRMED`).

## Collectors

| Collector | Typical kind | Notes |
|-----------|--------------|-------|
| `tls-endpoint` | DIRECTLY_OBSERVED | Allowlisted active probes; algorithm = peer cert PK |
| `certificates` | DIRECTLY_OBSERVED | Filesystem X.509 |
| `ssh` | DIRECTLY_OBSERVED / config parse | Host keys / config |
| `source-code` | PARSED_FROM_SOURCE | Categories prevent comment→usage |
| `dependencies` | often INFERRED | `capabilityOnly` metadata |
| `passive-network` | PARSED_FROM_TELEMETRY | Zeek/Suricata/NetFlow/normalized |

## Critical interfaces

1. **Telemetry → observation:** adapters must not invent crypto (NetFlow/JA3 gates verified).  
2. **Observation → asset identity:** fingerprint/endpoint keys can collapse distinct services (see asset-identity-review).  
3. **Integrity → inventory trust:** integrity APIs exist but are **not** enforced before `runDiscovery` / matching.  
4. **Inventory → match:** `inventoryProperty` scopes findings; offered groups excluded from default tokens.  
5. **Match → exposure:** weak evidence cannot reach `CONFIRMED_AFFECTED`.  
6. **Exposure → recommendation:** `exposureAssessmentId` linkage present.  
7. **Recommendation → migration assurance:** operation binding is in migration subsystem; not automatically wired from intelligence run output in one package call.

## Provenance example (passive hybrid + RSA)

```text
Zeek ssl.jsonl (path, sha256, byteLength, uid)
  → NormalizedPassiveEvent (selected group, cert PK, offers)
  → CryptographicAsset (negotiatedKeyExchange, certificatePublicKeyAlgorithm, metadata.sourceArtifactHash)
  → evidence[].sourceReference + contentFingerprint
  → CBOM pqcmigrate:* properties
  → (optional) verifyPassiveInventoryArtifacts
  → match / assess / recommend using asset fields
```
