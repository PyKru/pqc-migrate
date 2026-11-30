# Asset identity and deduplication review

**Code:** `discovery/identity.ts` (`computeAssetId`, `deduplicateAssets`)  
**Findings:** ADV-DISC-005, ADV-DISC-007

## Identity strategies (actual)

| Condition | Key material | Appropriate? |
|-----------|--------------|--------------|
| `fingerprintSha256` present | `fp\|assetType\|fingerprint` | Yes for certificates |
| else `publicKeyFingerprint` | `pub\|assetType\|pubFp` | Yes for SSH pubs / keys |
| else `endpoint` | `ep\|assetType\|endpoint` | Yes for TLS endpoints |
| else | type + path + algorithm + roles + subject | Fragile for source/deps |

Asset-type is included — same pubkey as certificate vs ssh-host-key **do not** merge (**verified**).

## Asset vs observation

**Fail / incomplete.** Model has no first-class observation ID collection. Multiple observations merge into one `CryptographicAsset`, promoting `observationKind` to the strongest rank and `migrationPriority` to max. Evidence arrays are preserved (**good**), but asset-level kind can read as fully direct even when half the evidence is inferred.

`firstObservedAt` / `lastObservedAt` are set from a single run clock — **no cross-run history**.

## Adversarial cases

| Case | Result |
|------|--------|
| Same cert fingerprint, two collectors | Merge; evidence kept; kind → DIRECTLY_OBSERVED |
| Same fingerprint, conflicting subjects | Merge; **first subject wins**; conflict hidden at asset level |
| Same endpoint two environments | No environment dimension → would collide |
| Same cert many hosts | Cert asset one; TLS assets separate; **relatedAssetIds unused** |
| Hostname case / trailing dot | Not canonicalized |
| Source same algorithm different roles | Roles participate in fallback identity → may split or collide |

## Provenance retention

- `discoverySources` unioned — pass  
- `evidence[]` appended — pass  
- Conflicting scalar fields (subject) — **fail** (silent keep-first)  
- Environment isolation — **absent**

## Area verdict

Fingerprint-first identity is a sound start. Missing observation identity, environment scope, conflict surfacing, and cert↔endpoint linking block enterprise-grade inventory.
