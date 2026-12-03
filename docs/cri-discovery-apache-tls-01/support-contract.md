# CRI-DISCOVERY-APACHE-TLS-01 — Support contract

**Status:** Normative for implementation. Written **before** coding. Extends COLLECT-03 Option A patterns onto one new Model B collector. **Does not invent a parallel inventory SoT or a generic config framework.**

| Field | Value |
|---|---|
| `collectorId` | `apache-tls` |
| `collectionSourceKind` | `filesystem_apache_tls` |
| Evidence ref kind | `discovery-apache-tls-artifact` |
| Observation kind | **`PARSED_FROM_CONFIGURATION`** |
| Method | `apache-httpd-ssl-config-parse` |
| Confidence band | `tls-config-declared` (ordinal reuse — same honesty class as nginx/HAProxy declared config) |
| Provenance `sourceKind` | `automated_harness` (**never** `filesystem_apache_tls`) |
| `trustClass` | `locally_reproducible` |
| `provenanceImpliesCertification` | **false** |
| INV-CUST gate | Required for exposure CONFIRMED; bind **config file bytes** |
| `contentFingerprint` | SHA-256 of **entry config file bytes** (not include-expanded union unless documented) |
| Asset type | `configuration` |
| Roles | `tls` |
| Default registry | Include in `defaultCollectors` alongside `tls-config` |

## Supported directives (mission-closed set)

| Directive | Metadata / notes field | Opens path? |
|---|---|---|
| `SSLEngine` | `sslEngine` (`on`/`off`) | N/A |
| `SSLProtocol` | `declaredTlsProtocols` | N/A |
| `SSLCipherSuite` | `declaredCipherSuites` | N/A |
| `SSLHonorCipherOrder` | `sslHonorCipherOrder` | N/A |
| `SSLCompression` | `sslCompression` | N/A |
| `SSLCertificateFile` | `declaredCertificatePathRefs` | **No** |
| `SSLCertificateKeyFile` | `declaredPrivateKeyPathRefs` | **No** — never open |
| `SSLCertificateChainFile` | `declaredCertificateChainPathRefs` | **No** |
| `SSLCACertificateFile` | `declaredCaCertificatePathRefs` | **No** |
| `SSLCACertificatePath` | `declaredCaCertificatePathRefs` (directory path string) | **No** |
| `SSLVerifyClient` | `sslVerifyClient` | N/A |
| `SSLVerifyDepth` | `sslVerifyDepth` | N/A |
| `SSLSessionTickets` | `sslSessionTickets` | N/A |

Unsupported / exotic Apache modules (e.g. `mod_ssl` expressions with runtime env expansion beyond path refusal rules) → honest skip/partial — **not** fabricated complete inventory.

## Evidence states (must not infer across)

| State | This collector may claim? | Rule |
|---|---|---|
| **Configuration declared** | **Yes** | Directives present in scoped Apache/`httpd` config text (after bounded Include resolution) |
| **Artifact parsed** | **Yes (config artifact)** | File bytes via safe-fs; directive-extracted |
| **Cert-or-key metadata observed** | **No** | Path refs as strings only |
| **Runtime use observed** | **No** | Config on disk ≠ loaded `httpd` process |
| **Negotiated crypto observed** | **No** | Declared protocols/ciphers ≠ handshake (`tls-endpoint` / passive-network) |

## Inputs / candidates

- Walk `filesystemRoots` with existing maxDepth / maxFiles / maxFileBytes / no-symlink rules.
- Candidate files (any of):
  - Name/ext: `*.conf`, `httpd.conf`, `apache2.conf`, `ssl.conf`, paths under `apache`, `apache2`, `httpd`, or `tls` segments
  - Content gate: at least one supported SSL directive marker
- Skip `node_modules`, `.git`, `private/` directory names.

## Failures / honesty

| Condition | Status | Code |
|---|---|---|
| No candidates under roots | `ok` | `NO_FILES` |
| Oversized file | `partial` | `FILE_TOO_LARGE` |
| Symlink | refuse via safe-fs | `SYMLINK_REFUSED` |
| Private-key PEM body in config text | `partial` | `PRIVATE_KEY_REFUSED` |
| Unbounded Include (shell/env/`..` escape / out-of-scope) | `partial` | `INCLUDE_REFUSED` |
| Include depth/file budget exceeded | `partial` | `INCLUDE_BUDGET` |
| Empty / no extractable SSL directives | skip or `partial` `MALFORMED_CONFIG` | |

**Absence ≠ proof of absence.** Empty/`NO_FILES` ≠ estate has no Apache TLS.

## Non-claims (locked)

- Config ≠ negotiated handshake ≠ runtime  
- FS Apache ≠ live API / cloud  
- No CL-06 reopen; no Model A/B merge  
- No dependsOn onto `certificates` from path refs alone  
- Holds: CRI-00 · Phase 3 · BENCH unchanged  
- Never `CONTINUOUS_INGESTION_READY` or certification claims  
