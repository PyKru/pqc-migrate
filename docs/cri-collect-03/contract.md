---
cursor:
  subagentId: "bc-2865aeed-833e-52e3-85fb-b6083405089e"
---

# CRI-COLLECT-03 — Phase C collector contract (`tls-config`)

**Status:** Normative for implementation. Written **before** coding. Extends COLLECT-01 Option A / COLLECT-02 patterns onto one new Model B collector. **Does not invent a parallel inventory SoT.**

| Field | Value |
|---|---|
| `collectorId` | `tls-config` |
| `collectionSourceKind` | `filesystem_tls_config` |
| Evidence ref kind | `discovery-tls-config-artifact` |
| Observation kind | **`PARSED_FROM_CONFIGURATION`** |
| Method | `tls-terminator-config-parse` |
| Confidence band | `tls-config-declared` (ordinal; peer of `ssh-config-declared`) |
| Provenance `sourceKind` | `automated_harness` (**never** `filesystem_tls_config`) |
| `trustClass` | `locally_reproducible` |
| `provenanceImpliesCertification` | **false** |
| INV-CUST gate | Required for exposure CONFIRMED; bind **config file bytes** |
| `contentFingerprint` | SHA-256 of **config file bytes** (not derived path strings) |
| Asset type | `configuration` |
| Roles | `tls` (+ `unknown` only if no TLS markers — normally skip) |
| Default registry | Include in `defaultCollectors` alongside existing collectors |

## Evidence states (must not infer across)

| State | This collector may claim? | Rule |
|---|---|---|
| **Configuration declared** | **Yes** | Directives present in scoped nginx/HAProxy config text |
| **Artifact parsed** | **Yes (config artifact)** | File bytes read via safe-fs and directive-extracted; not a cert DER parse |
| **Cert-or-key metadata observed** | **No** | May record `ssl_certificate` / `crt` **path references** as strings only; must **not** open those paths, parse X.509, or invent fingerprints |
| **Runtime use observed** | **No** | Filesystem config ≠ process loaded the file |
| **Negotiated crypto observed** | **No** | Declared `ssl_ciphers` / protocols ≠ handshake result (`tls-endpoint` / passive-network own that state) |

Cross-state inference is a contract violation (tests must lock this).

## Inputs / scope

- Walk `filesystemRoots` with existing maxDepth / maxFiles / maxFileBytes / no-symlink rules.
- Candidate files (any of):
  - Name/ext hints: `*.conf`, `*.cfg`, `nginx.conf`, `haproxy.cfg`, paths under a `tls/` segment
  - Content gate: file must match at least one TLS terminator marker (`ssl_protocols`, `ssl_certificate`, `ssl_ciphers`, `ssl-default-bind-`, `bind .* ssl`, `crt ` in HAProxy bind context)
- Skip `node_modules`, `.git`, `private/` directory names (same family as peer collectors).

## Extraction (normative)

### nginx flavor

| Directive | Metadata field | Notes |
|---|---|---|
| `ssl_protocols` | `declaredTlsProtocols: string[]` | Split on whitespace |
| `ssl_ciphers` / `ssl_ciphersuites` | `declaredCipherSuites: string[]` | Split on `:` |
| `ssl_certificate` | `declaredCertificatePathRefs: string[]` | Path string only |
| `ssl_certificate_key` | `declaredPrivateKeyPathRefs: string[]` | Path string only; **never open** |

### HAProxy flavor

| Directive / pattern | Metadata field | Notes |
|---|---|---|
| `ssl-default-bind-options` / `ssl-min-ver` | `declaredTlsProtocols` | Normalize tokens like `TLSv1.2` |
| `ssl-default-bind-ciphers` / `ssl-default-bind-ciphersuites` | `declaredCipherSuites` | Split on `:` |
| `bind … ssl … crt <path>` | `declaredCertificatePathRefs` | Path after `crt`; do not open |
| `no-sslv3` etc. | notes / metadata flags | Configuration declared only |

Flavor detection: nginx directives → `nginx`; HAProxy markers → `haproxy`; both → `mixed`; else skip.

## Observation emission

- Emit **one** observation per qualifying config file (not per directive).
- `algorithm`: first declared protocol if any, else `"tls-config"`.
- `algorithmFamily`: `OTHER` for protocol labels (not RSA/ECC key material).
- `quantumClassification`: remain honest — protocol declaration alone is **UNKNOWN** unless classify already maps; do not invent PQ-resistant from “TLSv1.3”.
- `metadata` must include:
  - `collectionProfile: "filesystem_tls_config"`
  - `tlsConfigFlavor`
  - `declaredTlsProtocols` (joined or array-as-string)
  - `declaredCipherSuites` (optional)
  - `declaredCertificatePathRefs` (optional)
  - `declaredPrivateKeyPathRefs` (optional; paths only)
- Evidence notes must state: configuration declared; not cert parse; not runtime; not negotiated; private key paths never opened.

## Failures / honesty

| Condition | Status | Code | Must not look like |
|---|---|---|---|
| No candidates under roots | `ok` | `NO_FILES` | Complete crypto coverage |
| Oversized file | `partial` | `FILE_TOO_LARGE` | Silent success |
| Symlink | skip / refuse via safe-fs | `SYMLINK_REFUSED` | Followed read |
| Private-key PEM body in file | `partial` | `PRIVATE_KEY_REFUSED` | Inventoried key |
| Malformed / empty after markers | skip or `partial` `MALFORMED_CONFIG` | Incomplete coverage claimed complete |
| Collector crash | orchestrator `failed` `COLLECTOR_CRASH` | — |

**Absence ≠ proof of absence.** Empty observations with `NO_FILES` must not imply the estate has no TLS terminators.

## Provenance bridge

Mirror k8s-tls / ssh Option A:

- `bridgeTlsConfigSharedProvenance` / `withTlsConfigProvenanceOverlay`
- Refuse writing `filesystem_tls_config` into `EvidenceProvenance.sourceKind`
- CBOM: all evidence slots via `pqcmigrate:evidence.{i}.*` carry collection + provenance pointers; **no** MAC/HMAC secrets (CL-06 closed by CRI-COLLECT-05)

## Explicit non-claims

- Not live Kubernetes API / cloud API collection
- Not SoftHSM / hardware HSM
- Not Model A/B inventory merge
- Not `CONTINUOUS_INGESTION_READY` / enterprise-readiness
- Does not change certificates, ssh, kubernetes-tls, tls-endpoint, passive-network behavior except registry/defaultCollectors membership
- Does not follow certificate path refs into `certificates`-equivalent observations inside this collector

## Wire / type deltas required

1. Extend `CollectionSourceKind` with `filesystem_tls_config`
2. Extend `ConfidenceBand` with `tls-config-declared` (+ BAND_TABLE entry)
3. Register collector in orchestrator `REGISTRY` + scope `defaultCollectors`
4. Export provenance helpers from `capabilities/discovery` (+ thin discovery re-export)
5. Lab fixtures under `examples/discovery-lab/tls-config/`
6. Adversarial suite `tests/unit/discovery-engine/tls-config-collect-03.test.ts`
7. Update orchestrator registry snapshot test to include `kubernetes-tls` **and** `tls-config`
