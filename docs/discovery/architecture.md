# Cryptographic discovery architecture

**Package:** `0.1.0` · **Module:** `discovery/`  
**Principle:** Local-first, allowlisted scope, facts ≠ inferences, reuse existing TLS/cert parsers.

## Existing system (pre-milestone)

| Component | Role |
|-----------|------|
| `migration/discovery` | Estate file walk → `DiscoveredDependency` rows |
| `infrastructure/certificates` | PEM/DER inventory |
| `infrastructure/tls/endpoint` | Authorized live TLS probes |
| `infrastructure/tls/assess` | Config-file TLS hints |
| `core/interop/cbom` | CycloneDX 1.6 export/import |
| `migration/assurance` | Migration evidence (separate from discovery inventory) |

## Gap addressed

Estate scan returned useful heuristics but mixed inferred and observed facts, lacked a stable multi-collector contract, and did not produce a normalized inventory with explicit quantum classification and CBOM bridge for the new model.

## Architecture

```
DiscoveryScope (explicit roots + TLS allowlist)
        │
        ▼
runDiscovery orchestrator
        ├── certificates
        ├── tls-endpoint
        ├── source-code
        ├── dependencies
        └── ssh
        │
        ▼
normalize + dedupe (stable assetId)
        │
        ▼
classifyQuantum (separate from collectors)
        │
        ▼
DiscoveryRunResult inventory
        ├── discoveryInventoryToCbom()
        └── optional assurance hand-off (planning inputs)
```

Collectors are independently testable. Failures are partial — one bad file does not abort the run.

## What stays independent

- Migration **execution** / assurance crash recovery remains under `migration/assurance`.
- Discovery does not mutate targets or collect private keys.
- Live cloud / live Kubernetes API collectors are designed but **not implemented** in this milestone (ADV-DISC-009). Filesystem `kubernetes-tls` (Secret manifests) and `tls-config` (terminator config) are separate, implemented Model B collectors — not live cluster or cloud inventory.

## Smallest coherent extension

Add `discovery/` rather than rewrite `migration/discovery`. Legacy `pqc discover` continues to call estate scan; `pqc discovery run` uses the new engine.
