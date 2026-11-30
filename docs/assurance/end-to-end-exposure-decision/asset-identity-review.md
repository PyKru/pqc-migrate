# Asset identity, inventory, and CBOM review

## Identity keys (`computeAssetId`)

Priority order:

1. `fingerprintSha256` (+ assetType + environment)  
2. `publicKeyFingerprint`  
3. `endpoint`  
4. Fallback composite (type, path, algorithm, roles, subject, environment)

## Findings

### E2E-EXP-02 — High — Fingerprint-dominant merge of distinct services

**Observation:** Two TLS endpoints sharing a certificate fingerprint merge into one asset. Conflicts are recorded for differing scalars (including endpoint), but the first endpoint wins and services are collapsed.

**Impact:** Exposure counts and recommendations may under-represent distinct network services; migration subject binding becomes ambiguous (“which hostname?”).

**Remediation:** Prefer composite identity `(fingerprint, endpoint)` for `tls-endpoint`, or emit related assets linked by certificate identity without collapsing service identity. Keep certificate assets separate from service assets.

### Deduplication strengths

- Conflicts surface for algorithm / KEX / cert PK / endpoint clashes.  
- Evidence and observationIds accumulate.  
- Offered groups merge by set-union.

## CBOM (CycloneDX **1.6**)

`discoveryInventoryToCbom` emits distinct `pqcmigrate:negotiatedKeyExchange`, `certificatePublicKeyAlgorithm`, `offeredKeyExchangeGroups`, signature properties. `publicKeyAlgorithm` is cert PK only. Schema validation via `validateCbomDocument` succeeded in E2E-29.

**Limitation:** Round-trip re-import of every proprietary property into a live inventory is not a first-class discovery ingest path (export correctness ≠ full bidirectional fidelity).
