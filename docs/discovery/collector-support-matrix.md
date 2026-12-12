# Collector support matrix

Authoritative operator matrix for tip registry collectors. Registry SoT:
`capabilities/discovery/orchestrator.ts` `REGISTRY` and
`discovery/conformance/matrix.ts` `REGISTERED_COLLECTOR_IDS` (must stay aligned).

Mission pack: [`../discovery-operator-sot-01/`](../discovery-operator-sot-01/).

| Collector | Status | Inputs | Observation kinds | Notes |
|-----------|--------|--------|-------------------|-------|
| certificates | **Implemented + tested** (+ CRI-COLLECT-01 provenance overlay) | PEM/DER under scoped roots | DIRECTLY_OBSERVED | Skips symlinks; bounds file size; optional `sharedProvenance` + `collectionSourceKind=filesystem_x509`; see `certificates-collect-01-operator.md` |
| pkcs12 | **Implemented + tested** (CRI-DISCOVERY-PKCS12-01 Phase B) | Local `.p12`/`.pfx` under scoped roots | DIRECTLY_OBSERVED | **Public certBag extract only** (empty-password MVP). Verified: `collectionSourceKind=filesystem_pkcs12` ≠ provenance `sourceKind`; pin `pkijs@4.0.1`+`asn1js@4.1.0`; refuses key/secret/unknown bags (IR-O5 whole-container); JKS out of MVP; no JWKS. Operator: `../cri-discovery-pkcs12-01-phase-b/operator-guide.md` |
| jwks | **Implemented + tested** (CRI-DISCOVERY-JWKS-01 Phase B — IR VERIFIED_WITH_LIMITATIONS) | Local `.jwks`/`.json` under scoped roots **when content matches** JWKS/`keys[]` or single-JWK shape | DIRECTLY_OBSERVED | **Public JWK parameters only**. `collectionSourceKind=filesystem_jwks` ≠ provenance `sourceKind`; parse pin = bounded recursive-descent JSON in `discovery/collectors/jwks-parse.ts` (no `JSON.parse` merge, no `jose`/OIDC fetch); refuses private/`oct` members; mixed partial when crisp; ambiguity → whole-file refuse; RFC 7638 thumbprints; `x5u` string-only; IR-O4 budgets B1–B7. Operator: `../cri-discovery-jwks-01-phase-b/operator-guide.md` |
| tls-endpoint | **Implemented + tested** | Explicit `host:port` + `authorizeTls` | DIRECTLY_OBSERVED | Wraps `assessTlsEndpoint`; no default scan. Live probe correctness remains EXTERNAL R1; conformance uses shape-double |
| source-code | **Implemented + tested** | `.ts/.js/.py/.go/.java` | PARSED_FROM_SOURCE | Narrow pattern set; not universal languages |
| dependencies | **Implemented + tested** | package.json, requirements.txt, pyproject.toml | INFERRED | Not runtime proof |
| ssh | **Implemented + tested** | `*.pub`, known_hosts, ssh_config | PARSED_FROM_CONFIGURATION | Refuses private key material |
| kubernetes-tls | **Implemented + tested** (CRI-COLLECT-02) | Local `kubernetes.io/tls` Secret YAML/JSON under scoped roots | PARSED_FROM_CONFIGURATION | **Filesystem Secret manifests only** — not live K8s API. Verified: `collectionSourceKind=filesystem_k8s_tls`; parses `tls.crt` public material; refuses `tls.key`; Option A `sharedProvenance` overlay; confidence band `k8s-tls-secret-parse`. Honesty lock: `CRI-TLS-DECLARED-HONESTY-01` / `npm run test:tls-declared-honesty`. Does **not** invent cluster endpoints, negotiated TLS, or cloud inventory from fixtures. Operator: `../cri-collect-02/operator.md` |
| tls-config | **Implemented + tested** (CRI-COLLECT-03) | Local nginx / HAProxy `.conf`/`.cfg` under scoped roots | PARSED_FROM_CONFIGURATION | **Declared terminator config only**. Verified: `collectionSourceKind=filesystem_tls_config`; emits declared protocols/ciphers and cert/key **path refs**; does **not** open those paths; not negotiated handshake; not live K8s/cloud. Honesty lock: `CRI-TLS-DECLARED-HONESTY-01` / `npm run test:tls-declared-honesty`. Confidence band `tls-config-declared`. Operator: `../cri-collect-03/operator.md` |
| apache-tls | **Implemented + tested** (CRI-DISCOVERY-APACHE-TLS-01 / K3-04) | Local Apache/`httpd` `.conf` under scoped roots (bounded `Include`/`IncludeOptional`) | PARSED_FROM_CONFIGURATION | **Declared Apache SSL config only**. Verified: `collectionSourceKind=filesystem_apache_tls`; mission-closed SSL directives; cert/key **path refs not opened**; shell/env Includes refused; not negotiated handshake; not live K8s/cloud. Honesty lock: `CRI-TLS-DECLARED-HONESTY-01` / `npm run test:tls-declared-honesty`. Confidence band `tls-config-declared`. Operator: `../cri-discovery-apache-tls-01/operator-guide.md` |
| passive-network | **Implemented + tested** | Local Zeek / Suricata / NetFlow / normalized roots | PARSED_FROM_TELEMETRY | No outbound I/O; NetFlow alone ≠ TLS. Independent review: `READY_AFTER_REMEDIATION` — see `passive-network-independent-review.md` |
| cloud / live K8s API | **Not implemented** | — | — | Architecture reserved (ADV-DISC-009). Distinct from filesystem `kubernetes-tls` |

All collectors report structured `CollectorFailure` entries without aborting the run.

## Capability distinctions (do not conflate)

| Mode | What it is | Tip status |
|------|------------|------------|
| Resource / config inspection | Parse local Secret YAML or TLS terminator config on disk | `kubernetes-tls`, `tls-config`, `apache-tls` **implemented** |
| Live endpoint probe | Authorized handshake to explicit `host:port` | `tls-endpoint` implemented; live correctness EXTERNAL R1 |
| Negotiation observation | What a probe or telemetry actually negotiated | tls-endpoint / passive-network — **not** inferred from static config fixtures |
| Cloud / live cluster inventory | Cloud APIs, kube API, ACM, LB crypto inventory | **Not implemented** (ADV-DISC-009) |
