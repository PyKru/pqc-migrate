# API reference

Contract source of truth: [`integrations/api-contract.json`](../../integrations/api-contract.json).

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/status` | Phase, public keyring view, compatibility, recent events |
| POST | `/api/discover` | Read-only discovery |
| POST | `/api/report` | Assessment + sequencing (+ optional phase-3 demos) |
| POST | `/api/encrypt` | Hybrid envelope encrypt |
| POST | `/api/decrypt` | Decrypt with prefer auto\|rsa\|pq |
| POST | `/api/sign` | Hybrid sign |
| POST | `/api/verify` | Hybrid verify |
| POST | `/api/migrate` | Simulate / execute migration jobs |
| POST | `/api/keys` | Public keyring material only |
| POST | `/api/enterprise` | Cert lifecycle, TLS hybrid, orchestrator, security assessment |

Compatibility rule: **additive-only** for required request fields within 0.x.
