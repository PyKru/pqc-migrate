# CRI-DISCOVERY-OPERATOR-SOT-01 — Collector support matrix (mission view)

**Authoritative live matrix:** [`../discovery/collector-support-matrix.md`](../discovery/collector-support-matrix.md)  
This file records the mission inventory and verified-property rules. Do not maintain a second conflicting table long-term — prefer the discovery path as SoT.

## Tip registry (10 + reserved)

Authoritative live matrix: [`../discovery/collector-support-matrix.md`](../discovery/collector-support-matrix.md). Historical tip `91f33ef` recorded 8 collectors; `apache-tls` added by CRI-DISCOVERY-APACHE-TLS-01; `pkcs12` added by CRI-DISCOVERY-PKCS12-01 Phase B.

| Collector id | Status | Default include | Option A provenance |
|---|---|---|---|
| `certificates` | Implemented + tested | Yes | Yes (COLLECT-01) |
| `pkcs12` | Implemented + tested (PKCS12-01 Phase B) | Yes | Yes |
| `tls-endpoint` | Implemented + tested (live R1 EXTERNAL) | Yes | No (explicit exemption) |
| `source-code` | Implemented + tested | Yes | No (explicit exemption) |
| `dependencies` | Implemented + tested | Yes | No (explicit exemption) |
| `ssh` | Implemented + tested | Yes | Yes |
| `kubernetes-tls` | Implemented + tested (COLLECT-02) | Yes | Yes |
| `tls-config` | Implemented + tested (COLLECT-03) | Yes | Yes |
| `apache-tls` | Implemented + tested (CRI-DISCOVERY-APACHE-TLS-01) | Yes | Yes |
| `passive-network` | Implemented + tested | When telemetry roots set | No (explicit exemption) |
| cloud / live K8s API | **Not implemented** | — | — |

## Verified properties — `kubernetes-tls`

Only properties proven by tip code + COLLECT-02 contract/tests:

| Property | Verified value |
|---|---|
| `collectorId` | `kubernetes-tls` |
| Input class | Local Secret YAML/JSON under scoped filesystem roots |
| Secret type filter | `kubernetes.io/tls` |
| Public material | Decodes / parses `tls.crt` |
| Private material | **Refused** — `tls.key` never decoded |
| `observationKind` | `PARSED_FROM_CONFIGURATION` |
| `collectionSourceKind` | `filesystem_k8s_tls` |
| Provenance `sourceKind` | `automated_harness` (≠ collection profile) |
| Confidence band | `k8s-tls-secret-parse` (ordinal) |
| Live Kubernetes API | **Not claimed** |
| Negotiated TLS / endpoints | **Not inferred** from Secret fixtures |
| SoftHSM / hardware | **Not claimed** |

## Verified properties — `tls-config`

Only properties proven by tip code + COLLECT-03 contract/tests:

| Property | Verified value |
|---|---|
| `collectorId` | `tls-config` |
| Input class | Local nginx / HAProxy `.conf`/`.cfg` |
| Emitted metadata | Declared TLS protocols, cipher lists, cert/key **path refs** |
| Path refs | Recorded as strings — **files are not opened** |
| `observationKind` | `PARSED_FROM_CONFIGURATION` |
| `collectionSourceKind` | `filesystem_tls_config` |
| Provenance `sourceKind` | `automated_harness` |
| Confidence band | `tls-config-declared` (ordinal) |
| Negotiated handshake | **Not claimed** |
| Runtime-loaded terminator state | **Not claimed** |
| Live K8s / cloud APIs | **Not claimed** |
| SoftHSM / hardware | **Not claimed** |

## Verified properties — `apache-tls`

| Property | Verified value |
|---|---|
| `collectorId` | `apache-tls` |
| Input class | Local Apache/`httpd` `.conf` (+ bounded Include graph) |
| Emitted metadata | Declared SSL protocols/ciphers/flags and cert/key **path refs** |
| Path refs | Recorded as strings — **files are not opened** |
| `observationKind` | `PARSED_FROM_CONFIGURATION` |
| `collectionSourceKind` | `filesystem_apache_tls` |
| Provenance `sourceKind` | `automated_harness` |
| Confidence band | `tls-config-declared` (ordinal) |
| Negotiated handshake | **Not claimed** |
| Runtime-loaded httpd state | **Not claimed** |
| Live K8s / cloud APIs | **Not claimed** |
| SoftHSM / hardware | **Not claimed** |

## Explicit non-inferences

Fixtures for `kubernetes-tls` / `tls-config` / `apache-tls` **must not** be used to claim:

1. Live cluster inventory or kube API reachability  
2. Arbitrary TLS endpoint presence or negotiation results  
3. Cloud ACM / LB crypto inventory  
4. Production accuracy or certification  

See [`k8s-capability-contract.md`](./k8s-capability-contract.md).
