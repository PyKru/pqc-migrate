# CRI-DISCOVERY-COVERAGE-01 — Collector coverage matrix

| Field | Value |
|---|---|
| Mission | Discovery coverage + evidence quality (read-only) |
| Tip | `2c8592db1db6be315ac9d6072fbf688021074dc8` (**MATCH** claimed; equal tip) |
| Tip subject | `docs: Discovery operator SoT alignment (CRI-DISCOVERY-OPERATOR-SOT-01) (#64)` |
| Registry SoT | `capabilities/discovery/orchestrator.ts` `REGISTRY` · `discovery/conformance/matrix.ts` `REGISTERED_COLLECTOR_IDS` |
| Operator SoT | `docs/discovery/collector-support-matrix.md` (aligned @ tip via SoT-01) |
| Conformance | C1–C9 × registered adapters — COLLECT-04 / 04A |
| Holds | CRI-00 · Phase 3 · BENCH — unchanged |
| CL-06 | **CLOSED** — do not reopen |

Status: **implemented** · **partial** · **proposed** · **external** · **blocked**.

---

## 1. Registered collectors (tip)

| Collector | Status | Input class | Observation kind | Provenance Option A | Conformance notes | Coverage ceiling |
|---|---|---|---|---|---|---|
| `certificates` | **implemented** | PEM/DER under scoped roots | `DIRECTLY_OBSERVED` | Yes | C1–C9 universal (COLLECT-01) | Public cert parse only; OpenSSL host dep for signature text |
| `pkcs12` | **implemented** | Local `.p12`/`.pfx` | `DIRECTLY_OBSERVED` | Yes | C1–C9 universal | Public certBag only; empty-password MVP |
| `jwks` | **implemented** (Phase B product IR pending) | Local `.jwks`/`.json` content-sniffed JWKS/JWK | `DIRECTLY_OBSERVED` | Yes | C1–C9 universal | Public JWK only; no OIDC fetch; IR-O4 budgets |
| `tls-endpoint` | **implemented** (live correctness **external**) | Explicit `host:port` + `authorizeTls` | `DIRECTLY_OBSERVED` | Exempt | Shape-double offline; C2/C3/C7 exemptions; **R1 EXTERNAL** | Negotiated suite under probe budget ≠ full capability matrix |
| `source-code` | **implemented** / **partial** accuracy | `.ts/.tsx/.js/.jsx/.mjs/.cjs/.py/.go/.java` | `PARSED_FROM_SOURCE` | Exempt | Regex patterns; not AST | Languages beyond set → FN; comments can FP |
| `dependencies` | **implemented** / **partial** | package.json, requirements.txt, pyproject.toml | `INFERRED` | Exempt | Manifest ≠ runtime | Nested manifests / other ecosystems miss |
| `ssh` | **implemented** | `*.pub`, known_hosts, ssh_config | `PARSED_FROM_CONFIGURATION` | Yes | Refuses private keys | Config ≠ live session |
| `kubernetes-tls` | **implemented** (COLLECT-02) | Local `kubernetes.io/tls` Secret YAML/JSON | `PARSED_FROM_CONFIGURATION` | Yes | FS only; refuses `tls.key` | **≠** live K8s API |
| `tls-config` | **implemented** (COLLECT-03) | nginx / HAProxy `.conf`/`.cfg` | `PARSED_FROM_CONFIGURATION` | Yes | Path refs not opened | Apache/`httpd` **not** covered (K3-04) |
| `passive-network` | **implemented** / **partial** | Local Zeek / Suricata / NetFlow roots | `PARSED_FROM_TELEMETRY` | Exempt | No outbound I/O; NetFlow alone ≠ TLS | Sensor completeness bounds recall |

Reserved row (not a registry id): **cloud / live K8s API** — **blocked** / **external** (ADV-DISC-009). Distinct from filesystem `kubernetes-tls`.

---

## 2. Capability × evidence-class coverage

| Crypto / estate surface | Covered by | Evidence class | Gap class |
|---|---|---|---|
| X.509 files on disk | `certificates` | Direct parse | Residual: KeyUsage coarseness, OpenSSL dep |
| K8s TLS Secret manifests (FS) | `kubernetes-tls` | Config parse → cert bytes | Exotic YAML fold forms (K2-04) |
| Declared nginx/HAProxy TLS policy | `tls-config` | Config-declared | Path ref ≠ opened cert; exotic includes (K3-05) |
| Declared Apache/`httpd` TLS policy | — | — | **proposed** ENG (K3-04) |
| Authorized live handshake | `tls-endpoint` | Direct (when authorized) | Live correctness **external** R1 |
| Passive negotiated TLS (telemetry) | `passive-network` | Telemetry parse | Incomplete/supporting bands |
| SSH host keys / ssh_config | `ssh` | Key parse / config-declared | Session negotiation absent |
| Source API / import heuristics | `source-code` | Parsed-from-source | Narrow languages; FP/FN residuals |
| Dependency manifests | `dependencies` | Inferred | ≠ runtime proof |
| PKCS#12 / JKS truststores | `pkcs12` (P12 only; JKS deferred) | Direct public certBag | JKS still proposed; password-required residual |
| Static JWKS / OIDC keysets | `jwks` (local FS public JWK) | Direct public parse | Live OIDC/`jwks_uri` fetch still forbidden (HOLD); product IR pending |
| Live kube API / cloud ACM/LB/KMS | — | — | **blocked** / **external** |
| SoftHSM / PKCS#11 hardware inventory | fixtures only | — | **blocked** claim path |

---

## 3. Conformance × provenance summary

| Check | Universal | Collector-specific | Explicit unsupported (exemption) |
|---|---|---|---|
| C1 Determinism | 7 | tls-endpoint (shape-double) | — |
| C2 Provenance | certificates, ssh, kubernetes-tls, tls-config | — | tls-endpoint, source-code, dependencies, passive-network |
| C3 Evidence integrity | certificates, ssh, kubernetes-tls, tls-config | tls-endpoint, source-code, dependencies, passive-network | — |
| C4–C6, C9 | all 8 | — | — |
| C7 Resource safety | most | tls-endpoint | — |
| C8 Idempotency | most | tls-endpoint | — |

Option A `sharedProvenance`: **4/8** collectors — partial by contract, not silent skip (VG-DISC-04).

---

## 4. Posture after tip SoT-01

| Prior honesty gap | Tip posture |
|---|---|
| Operator matrix missing `kubernetes-tls` / `tls-config` | **Closed** |
| “K8s not implemented” conflation | **Closed** |
| CBOM asset-level confidence doc lag | **Closed** (discovery path = per-evidence-only) |

Registry coverage itself remains **partial** vs enterprise crypto surfaces: strong local FS + authorized probe + telemetry; no live cloud/API; deferred Apache/PKCS#12/JWKS; accuracy residuals travel with citations.
