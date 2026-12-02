# Discovery accuracy matrix (post-hardening)

HEAD after hardening · Package `0.1.0` · Corpus **v1** (synthetic)

| Collector | Capability | Evidence type | Accuracy | Known false positives | Known false negatives | Limitations |
|-----------|------------|---------------|----------|----------------------|----------------------|-------------|
| TLS | Allowlisted probes | DIRECTLY_OBSERVED | Medium↑ | Misreading probe suites as ads | Full KEX/group on TLS 1.3 | First-class `negotiatedKeyExchange` / `certificatePublicKeyAlgorithm` / `negotiatedCipher`; TLS 1.3 group still unavailable from Node |
| Certificates | PEM/DER + openssl sig | DIRECTLY_OBSERVED | Medium↑ | Role guess when keyUsage empty | Chains, multi-PEM | Signature now recorded; confidence band `direct-x509-parse` |
| Source code | Partitioned patterns | category-specific | Medium↑ on v1 | Residual name hits in code | Reachability, aliases | Not AST; ordinal confidence bands |
| Dependencies | Nested manifests | INFERRED | Medium↑ | Installed ≠ used | Lockfile graphs | Still inference; band `dependency-manifest-inferred` |
| SSH | Pubs + config | PARSED_FROM_CONFIGURATION | Medium | Config ≠ session | Live SSH | Private keys refused |
| Cloud | — | — | N/A | — | All | Not in scope |

ADV-DISC-001..003: **closed with regressions**. ADV-DISC-004/007: residual hardening landed (negotiated semantics + ordinal confidence bands) — **not** production accuracy. ADV-DISC-008 schema-CI residual: **closed** by `DISC-ADV-008-SCHEMA` (pinned official JSON Schema + CI). Third-party CBOM tool IV still unverified (≠ BENCH-04).
