# Discovery implementation roadmap

| Phase | Status |
|-------|--------|
| 0 Architecture review | **Done** — reuse estate TLS/cert/CBOM; new `discovery/` engine |
| 1 Foundation | **Done** — scope, collectors contract, identity, orchestrator |
| 2 High-value collectors | **Done** — TLS, certificates, source, dependencies, SSH |
| 3 Classification + inventory | **Done** — classifyQuantum + dedupe + DiscoveryRunResult |
| 4 CBOM + evidence | **Done** — CBOM bridge + run evidence metadata (local) |
| 5 Demo + docs | **Done** — demo script + docs/discovery/* |

## Next

- Accuracy hardening IR closed **PASS_WITH_LIMITATIONS** — tip disposition [`accuracy-hardening-independent-review-disposition.md`](./accuracy-hardening-independent-review-disposition.md) (not production accuracy)  
- Labeled corpus growth beyond v1 floor (separate grant)  
- Cloud collectors with explicit permission model  
- Deeper language coverage with precision evaluation  
- Wire inventory priorities into migration planning APIs without silent inference promotion  
