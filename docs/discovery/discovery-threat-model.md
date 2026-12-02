# Discovery threat model

## Trust boundaries

| Boundary | Trust assumption | Control |
|----------|------------------|---------|
| Filesystem roots | Operator-selected; untrusted content | Symlink skip; max size/depth/files; path-in-scope checks per collector |
| TLS targets | Explicit allowlist + authorizeTls | Scope constructor gate before network |
| Collectors | May fail / mis-parse | Partial failures; orchestrator continues |
| Inventory / CBOM consumers | May over-trust labels | **Weak** — semantic defects can mislead |
| Assurance layer | Separate from discovery | Discovery is not third-party attestation |

## Attacker-controlled inputs

- Malformed certs, source, SSH configs, manifests  
- Oversized trees/files  
- Symlinks attempting escape  
- Hostile TLS endpoints (timeouts, weird chains)  
- Crafted algorithm strings in comments to inflate inventory  

## Resource limits

Present: `maxFileBytes`, `maxFiles`, `maxDepth`, TLS `timeoutMs`, concurrency cap, TLS connection budget.  
Gaps: no global wall-clock for full run; source loads full file into string up to maxFileBytes.

## Privacy / secrets

- Private SSH keys refused when marker present; private key filenames skipped.  
- Cert collector does not intentionally read private keys; mixed PEM may fail parse.  
- Source evidence stores fingerprint of up to 64KB text — still retains risk if secrets embedded in scanned files.  
- No silent upload.

## Evidence integrity

- Per-observation metadata with runId/scopeId.  
- Local integrity only — not independent attestation.  
- Confidence uses ordinal evidence bands (ADV-DISC-007 residual hardening) — still not Bayesian / production-calibrated.  
- CBOM can **corrupt** meaning (ADV-DISC-001).

## Cross-cutting probe results

| Control | Result |
|---------|--------|
| Unauthorized TLS | Blocked |
| Symlink file skip | Pass |
| Oversized cert | FILE_TOO_LARGE |
| Malformed cert | Soft-fail |
| Partial collector failure | Other collectors continue |
| Secret in SSH known_hosts private key PEM | PRIVATE_KEY_REFUSED; not exported |
