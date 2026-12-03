---
cursor:
  subagentId: "bc-2865aeed-833e-52e3-85fb-b6083405089e"
---

# CRI-COLLECT-03 — Phase B coverage matrix + selection

| Field | Value |
|---|---|
| Base tip | `324e17d` |
| Selection rule | One narrow vertical; cryptographic relevance × coverage gain × provenance honesty × privilege/secret risk × overlap × complexity × attack surface |
| Recorded | 2026-12-03T16:32Z (UTC) |

## Coverage matrix (existing vs gap)

| Surface | Existing collector | Evidence state today | Gap? |
|---|---|---|---|
| X.509 PEM/CRT/CER/DER files | `certificates` | cert-or-key metadata observed (`DIRECTLY_OBSERVED`) | No |
| SSH host keys / ssh_config | `ssh` | pub parse / config declared | No |
| K8s `kubernetes.io/tls` Secret YAML | `kubernetes-tls` | Secret artifact → decoded tls.crt metadata | No (COLLECT-02) |
| Active TLS handshake | `tls-endpoint` | negotiated (authorizeTls) | No |
| Passive Zeek/Suricata/NetFlow | `passive-network` | negotiated-from-telemetry | No |
| Source / dependency mentions | `source-code` / `dependencies` | inferred / parsed-from-source | No |
| **nginx / HAProxy TLS terminator config** | **none** | estate fixtures declare `ssl_protocols` / ciphers / cert **paths** only | **Yes** |
| PKCS#12 / JKS / truststores | none | — | Yes (higher secret risk) |
| JWKS / OIDC static keysets | none | — | Yes (narrower PQC edge vs terminators) |
| Live Kubernetes API inventory | none | ADV-DISC-009 deferred | Blocked / not authorized |
| Live cloud KMS/ACM/IAM APIs | none | outbound + privilege | Blocked / not authorized |
| SoftHSM / PKCS#11 hardware inventory | fixtures only | SoftHSM≠hardware locked | Forbidden claim path |

## Ranked candidates

| Rank | Candidate | Crypto relevance | Coverage gain | Provenance | Privileges | Secret risk | Overlap | Complexity | Attack surface | Decision |
|---:|---|---|---|---|---|---|---|---|---|---|
| **1** | **TLS terminator config (nginx + HAProxy filesystem)** | **High** — protocols/ciphers/cert path policy drive PQC edge migration | **High** — present in pilot/sample/enterprise/e2e estates; zero Model B coverage | Local file parse; Option A overlay | Read-only FS in scope | **Low** — never open `ssl_certificate_key` / `crt` key material; path refs only | Distinct from `certificates` (bytes) and `tls-endpoint` (negotiated) | Low–moderate directive extract | Filesystem only | **SELECT** |
| 2 | PKCS#12 / `.p12`/`.pfx` public-cert extract | High | Medium | File parse | Read-only FS | **High** — containers often hold private keys; password handling | Partial overlap with certificates | Moderate (ASN.1/PKCS) | FS + crypto parsers | Defer |
| 3 | Static JWKS filesystem | Medium | Medium | File parse | Read-only FS | Low (public JWK) | Some OIDC/CVR fixtures elsewhere | Low | FS | Defer (less estate PQC pressure than TLS edge) |
| 4 | Apache `SSLEngine`/`SSLCertificateFile` config | High | Medium | File parse | Read-only FS | Low | Same family as #1 | Low | FS | Fold later; estates skew nginx/HAProxy |
| 5 | Live K8s API Secret/Ingress TLS | High | High | Live API | Cluster RBAC | Medium–high | Would supersede filesystem k8s-tls claims if dishonest | High | Network + API | **Reject this mission** |
| 6 | Live cloud ACM/IAM/KMS list | High | High | Live API | Cloud IAM | High | New privilege model | High | Network + credentials | **Reject this mission** |

## Selected vertical

**`tls-config`** — filesystem TLS terminator configuration collector (nginx + HAProxy).

### Why this one

1. **Cryptographic relevance:** Declared TLS protocol floors and cipher lists are first-class PQC migration signals for edge terminators; estates already encode TLS 1.2-only vs 1.3 policy.
2. **Coverage gain:** No existing collector emits `configuration` assets for terminator policy; certificates only see leaf files when present under roots, not “what the terminator claims to use.”
3. **Provenance honesty:** Fits Option A — `collectionSourceKind=filesystem_tls_config` ≠ provenance `automated_harness`; observation **`PARSED_FROM_CONFIGURATION`** only.
4. **Privileges / secrets:** Read scoped files; refuse private-key PEM content; record key **path strings** without opening them.
5. **Overlap:** Complements, does not replace, `certificates` / `tls-endpoint` / `kubernetes-tls` / `ssh`.
6. **Complexity / attack surface:** Text directive extract; no YAML crypto decode; no network.

### Explicit non-selection of live APIs

| Rejected | Why it loses here |
|---|---|
| Live Kubernetes API | Authorization boundary: filesystem `kubernetes-tls` does **not** authorize live collection (ADV-DISC-009). Needs separate grant, kube credentials, and a different privilege/provenance model. Higher attack surface and secret risk. |
| Live cloud APIs (ACM/IAM/KMS/…) | Outbound network + cloud credentials; Phase 3 / continuous-ingest readiness claims risk; not local-first. Outside permanent authorization boundaries for this mission. |

## Non-claims locked at selection

- Config parse ≠ cert metadata observed (path ref ≠ opened/parsed cert).
- Config parse ≠ runtime use observed.
- Config parse ≠ negotiated cipher/group observed.
- Absence of a directive ≠ proof the terminator does not use that crypto.
- Incomplete/partial collect ≠ complete coverage.
