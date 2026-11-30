# Threat model — exposure decision chain

## Adversaries considered

| # | Adversary | Mitigations observed | Residual |
|---|-----------|----------------------|----------|
| 1 | Malicious telemetry producer | Local-file allowlist roots; no silent outbound | Pre-ingest lies become “facts” if ingested |
| 2 | Misconfigured sensor | Limitations fields; incomplete handshake conservatism | Incomplete ≠ malicious |
| 3 | Modified ingested artifact | Re-hash detect MODIFIED/TRUNCATED/SUBSTITUTED | Not auto-gated into decisions |
| 4 | Substituted artifact | Same | Same |
| 5 | Misleading research feed | Authenticity fields; expert-review for asymptotic math | Process-dependent allowlisting |
| 6 | Misparsed paper | Normalize validation; synthetic fixtures | Real PDF/HTML parsers limited |
| 7 | Stale/poisoned inventory | Partial (reassess APIs) | No freshness gate |
| 8 | Identity-collision attacker | Conflicts array | Fingerprint merge collapses services |
| 9 | Malicious dependency metadata | capabilityOnly / weak categories | Metadata can still inflate potential |
| 10 | Compromised migration executor | P0 evidence binding / HMAC | Separate subsystem |
| 11 | Unauthorized evidence writer | Local FS permissions / no cloud upload in passive path | Host compromise out of scope |
| 12 | Operator forcing favorable result | Explicit states; cannot easily force CONFIRMED with comment-only | CLI could omit verify |

## Trust boundaries

1. Filesystem telemetry roots  
2. Research fixture authenticity  
3. Integrity verify vs decide  
4. Inventory identity  
5. Match → exposure promotion  
6. Recommendation → migration operation  

Distinguish **malicious attacks** from **data quality failures** (missing sensors, partial handshakes) — both must preserve uncertainty.
