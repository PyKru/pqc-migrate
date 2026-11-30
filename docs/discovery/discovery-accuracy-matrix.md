# Discovery accuracy matrix

Baseline HEAD `1014174` · Review-only · Synthetic corpus unless noted

| Collector | Capability | Evidence type | Accuracy | Known false positives | Known false negatives | Limitations |
|-----------|------------|---------------|----------|----------------------|----------------------|-------------|
| TLS | Live allowlisted handshake probes | DIRECTLY_OBSERVED (+ inferred notes) | Medium | Reading probe-accepted suites as “server advertising” | Full cipher/group enumeration; TLS1.3 KEX detail | Asset.algorithm = cert PK; negotiated cipher not first-class |
| Certificates | PEM/DER leaf parse | DIRECTLY_OBSERVED | Medium for PK; **Low** overall | Always assigning digital-signature role | Signature alg, keyUsage, chains, multi-PEM | Signature missing; CBOM maps PK→signatureAlgorithmRef |
| Source code | Regex on code extensions | PARSED_FROM_SOURCE | **Low–Medium** | Comment `ECDSA`/`P-256` → migration priority 65 | Nested/complex call patterns; line-level | No AST; no test/prod split |
| Dependencies | Top-level manifests only | INFERRED | Medium when found | Treating PQC lib install as resistant capability | Nested package.json / lockfile graph | Not runtime use |
| SSH | Public keys + ssh_config | PARSED_FROM_CONFIGURATION | Medium | HostKeyAlgorithms name → family heuristics | Live SSH negotiation | Private keys refused (good) |
| Cloud | — | — | N/A | — | All cloud crypto | Not implemented (correct) |

**Aggregate demo:** 12 assets ≠ coverage or precision.
