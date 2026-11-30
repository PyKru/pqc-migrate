# Discovery security and privacy model

## Threat model (local-first)

| Threat | Mitigation |
|--------|------------|
| Symlink escape | `lstat` / reject symlink roots; collectors skip symlink entries |
| Unbounded network scan | TLS only on explicit allowlist + `authorizeTls: true` |
| Secret exfiltration | Never collect private keys; SSH refuses PRIVATE KEY markers |
| Oversized inputs | `maxFileBytes` / `maxFiles` / `maxDepth` |
| Malformed assets | Per-file try/catch → partial failure |
| Silent upload | No network export; local JSON/CBOM only |

## Privacy

- Fingerprints and bounded findings preferred over full source retention.
- Evidence stores content fingerprints, not entire files.
- Discovery reports must not include access tokens or private key PEM.

## Relationship to assurance

Discovery inventory is **not** an HMAC trust receipt or third-party attestation. It can feed migration planning; migration assurance remains a separate evidence path for executed migrations.
