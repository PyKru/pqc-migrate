# CRI-DISCOVERY-OPERATOR-SOT-01 — Kubernetes / TLS capability contract

Normative operator wording for tip `91f33ef`. Fixes VG-DISC-02: “K8s not implemented” must not erase the filesystem Secret collector.

## Four distinct capabilities

| Capability | Definition | Tip status | Collector / surface |
|---|---|---|---|
| **Resource / config inspection** | Parse local Kubernetes Secret manifests or TLS terminator config files on disk | **Implemented** | `kubernetes-tls`, `tls-config` |
| **Live endpoint probe** | Authorized TLS handshake to an explicit `host:port` | **Implemented** (correctness EXTERNAL R1) | `tls-endpoint` |
| **Negotiation observation** | Observe what was actually negotiated (probe or passive telemetry) | **Partial** — tls-endpoint / passive-network only | Not static config |
| **Cloud / live cluster inventory** | Cloud provider APIs, live Kubernetes API, ACM, load-balancer crypto inventory | **Not implemented** (ADV-DISC-009) | Reserved row only |

## Required operator language

**Prefer:**

- “Filesystem `kubernetes-tls` inventories `kubernetes.io/tls` Secret **YAML/JSON on disk**; it does **not** call the Kubernetes API.”
- “Live cloud / live K8s API collectors are **not implemented** (ADV-DISC-009).”
- “`tls-config` records **declared** protocols/ciphers/path refs; it does **not** observe negotiation.”

**Avoid:**

- “K8s not implemented” without the filesystem caveat  
- “Kubernetes collector” without saying filesystem vs live API  
- Inferring endpoints, SNI, or negotiated suites from Secret or nginx fixtures  

## Cross-links (do not duplicate contracts)

| Topic | Authoritative pack |
|---|---|
| kubernetes-tls vertical | [`../cri-collect-02/`](../cri-collect-02/) |
| tls-config vertical | [`../cri-collect-03/`](../cri-collect-03/) |
| Operator limitations | [`../discovery/known-limitations.md`](../discovery/known-limitations.md) |
| Architecture note | [`../discovery/architecture.md`](../discovery/architecture.md) |

## Holds

CRI-00 · Phase 3 · BENCH-03/04 unchanged. No live/cloud collection authorized by this mission.
