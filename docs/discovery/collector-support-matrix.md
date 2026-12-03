# Collector support matrix

| Collector | Status | Inputs | Observation kinds | Notes |
|-----------|--------|--------|-------------------|-------|
| certificates | **Implemented + tested** (+ CRI-COLLECT-01 provenance overlay) | PEM/DER under scoped roots | DIRECTLY_OBSERVED | Skips symlinks; bounds file size; optional `sharedProvenance` + `collectionSourceKind=filesystem_x509`; see `certificates-collect-01-operator.md` |
| tls-endpoint | **Implemented + tested** | Explicit `host:port` + `authorizeTls` | DIRECTLY_OBSERVED | Wraps `assessTlsEndpoint`; no default scan |
| source-code | **Implemented + tested** | `.ts/.js/.py/.go/.java` | PARSED_FROM_SOURCE | Narrow pattern set; not universal languages |
| dependencies | **Implemented + tested** | package.json, requirements.txt, pyproject.toml | INFERRED | Not runtime proof |
| ssh | **Implemented + tested** | `*.pub`, known_hosts, ssh_config | PARSED_FROM_CONFIGURATION | Refuses private key material |
| passive-network | **Implemented + tested** | Local Zeek / Suricata / NetFlow / normalized roots | PARSED_FROM_TELEMETRY | No outbound I/O; NetFlow alone ≠ TLS. Independent review: `READY_AFTER_REMEDIATION` — see `passive-network-independent-review.md` |
| cloud/infrastructure | **Not implemented** | — | — | Architecture reserved (P2) |

All collectors report structured `CollectorFailure` entries without aborting the run.
