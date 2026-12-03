# CRI-DISCOVERY-APACHE-TLS-01 — Evidence contract

## Observation shape

One `DiscoveryObservation` per qualifying **entry** Apache config file (after bounded Include resolution).

| Field | Rule |
|---|---|
| `observationId` | Stable hash over `apache-tls\|${contentFingerprint}\|${sourcePath}` (first 32 hex) |
| `observationKind` | `PARSED_FROM_CONFIGURATION` only |
| `algorithm` | First declared protocol if any, else `"apache-tls"` |
| `algorithmFamily` | Via `familyOf` — protocol labels stay honest (`OTHER` / UNKNOWN as classify dictates) |
| `quantumClassification` | **UNKNOWN** from protocol declaration alone — do not invent PQ-resistant from `TLSv1.3` |
| `discoverySources` | `["apache-tls"]` |
| `assetType` | `configuration` |
| `roles` | `["tls"]` |

## Evidence row

| Field | Value |
|---|---|
| `collectorId` | `apache-tls` |
| `method` | `apache-httpd-ssl-config-parse` |
| `collectionSourceKind` | `filesystem_apache_tls` |
| `confidenceBand` | `tls-config-declared` |
| `contentFingerprint` | SHA-256 of entry file bytes |
| `sharedProvenance` | Option A overlay via `withApacheTlsProvenanceOverlay` |
| Provenance `evidence.kind` | `discovery-apache-tls-artifact` |
| Provenance `producedBy` | `apache-tls@${COLLECTOR_VERSION}` |
| Provenance `sourceKind` | `automated_harness` (or other shared enum — **never** collection profile) |

## Metadata keys

| Key | Meaning |
|---|---|
| `collectionProfile` | `filesystem_apache_tls` |
| `apacheTlsFlavor` | `httpd` (reserved for future aliases) |
| `declaredTlsProtocols` | Joined `SSLProtocol` tokens |
| `declaredCipherSuites` | Joined `SSLCipherSuite` tokens (split on `:`) |
| `declaredCertificatePathRefs` | `SSLCertificateFile` paths |
| `declaredPrivateKeyPathRefs` | `SSLCertificateKeyFile` paths (**never opened**) |
| `declaredCertificateChainPathRefs` | `SSLCertificateChainFile` |
| `declaredCaCertificatePathRefs` | `SSLCACertificateFile` / `SSLCACertificatePath` |
| `sslEngine` / `sslHonorCipherOrder` / `sslCompression` / `sslVerifyClient` / `sslVerifyDepth` / `sslSessionTickets` | Declared scalars when present |
| `includedFiles` | Bounded include path list (optional) |

## CBOM (COLLECT-05)

- Bridge via existing `discoveryInventoryToCbom` — **per-evidence-only** confidence policy.
- Every `apache-tls` evidence row preserved (no first-bridged-only break).
- **Must not** invent `dependsOn` onto certificate assets from path-string refs alone.
- CL-06 remains **CLOSED**.

## Provenance disambiguation lock

```
collectionSourceKind  = filesystem_apache_tls     // collection profile
provenance.sourceKind = automated_harness         // shared enum
```

Tests must fail if these are conflated.
