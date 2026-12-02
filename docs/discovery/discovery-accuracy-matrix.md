# Discovery accuracy matrix (post-hardening)

HEAD after hardening · Package `0.1.0` · Corpus **v1** (synthetic)

| Collector | Capability | Evidence type | Accuracy | Known false positives | Known false negatives | Limitations |
|-----------|------------|---------------|----------|----------------------|----------------------|-------------|
| TLS | Allowlisted probes | DIRECTLY_OBSERVED | Medium↑ | Misreading probe suites as ads | Full KEX/group | `algorithm` still cert PK; `negotiatedCipher` added |
| Certificates | PEM/DER + openssl sig | DIRECTLY_OBSERVED | Medium↑ | Role guess when keyUsage empty | Chains, multi-PEM | Signature now recorded |
| Source code | Partitioned patterns | category-specific | Medium↑ on v1 | Residual name hits in code | Reachability, aliases | Not AST |
| Dependencies | Nested manifests | INFERRED | Medium↑ | Installed ≠ used | Lockfile graphs | Still inference |
| SSH | Pubs + config | PARSED_FROM_CONFIGURATION | Medium | Config ≠ session | Live SSH | Private keys refused |
| Cloud | — | — | N/A | — | All | Not in scope |

ADV-DISC-001..003: **closed with regressions**. ADV-DISC-008 schema-CI residual: **closed** by `DISC-ADV-008-SCHEMA` (pinned official JSON Schema + CI). ADV-DISC-004..007: partially addressed or residual. Third-party CBOM tool IV still unverified (≠ BENCH-04).
