# Configuration

Only surfaces that exist on tip are documented here. No invented env knobs.

## Risk posture (CLI)

Operator-selected on assess / plan / report / maturity / estate:

```bash
npm run pqc -- assess --path ./examples/sample-estate --posture baseline
npm run pqc -- assess --path ./examples/sample-estate --posture elevated
npm run pqc -- assess --path ./examples/sample-estate --posture emergency
```

| Value | Meaning |
|-------|---------|
| `baseline` | Default quantum / HNDL prioritization |
| `elevated` | Boost RSA-1024 + long-lived RSA key-transport planning priority |
| `emergency` | Treat RSA key-transport & signature auth as immediate cutover *candidates* while keys work |

Posture is **operator-selected**, not cryptographic proof that RSA-2048 is classically broken. Shared labels: `shared/domain/policy/risk-posture.ts`.

## Assessment weights

Optional JSON weights file:

```bash
npm run pqc -- assess --path ./examples/sample-estate --weights ./examples/config/risk-weights.json
```

Fixture: [`../../examples/config/risk-weights.json`](../../examples/config/risk-weights.json).

## Migration phases

Policy phases: `rsa-legacy` → `hybrid-dual` → `pq-primary` → `pq-only` (`shared/domain/policy/migration-phase.ts`).  
Simulate/execute accept `--phase <phase>`. Planning outputs do **not** authorize production cutover.

## Authorization gates

| Action | Gate |
|--------|------|
| `migration execute` / `rollback` | `--authorize YES` |
| `discover … --runtime --pid` | `--authorize YES` |
| `tls endpoint` | `--authorize YES` |
| `discovery run … --tls` | `--authorize-tls YES` |
| `orchestrate` non-dry | `--authorize YES` |

Without the flag, mutating paths refuse (tip: `Refusing execute without --authorize YES`).

## Logging

`--verbose` / `--quiet` on the CLI.

## Provider / custody related env (existing; honesty)

Documented in custody / pilot packs — do not invent new production claims:

| Concern | Honesty |
|---------|---------|
| SoftHSM / `PKCS11_MODULE` | Software fixture ≠ physical HSM |
| `PQC_CLOUD_KMS_*` / mock evidence scripts | Mock ≠ live production KMS unless soak evidence on disk |
| `PQC_PRODUCTION=1` + `custody:production-check` | Operator production mode check — not whole-product FIPS |

## Next.js UI (optional)

`npm run dev -- --port 3457` — Control Center / `/docs`. Supporting only; not required for CLI product path; not live-probed as a primary differentiator in CRI-DOCS-01 Phase 0.
