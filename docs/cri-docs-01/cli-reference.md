# CLI reference

Working SoT: `cli/pqc-migrate.ts` via `npm run pqc`. Thin `apps/cli` does **not** rewrite this surface.  
Full tip help capture: [`captures/help.txt`](./captures/help.txt).

## Global

| Flag / command | Notes |
|----------------|-------|
| `--version` | `pqc-migrate 0.1.0` |
| `--help` | Usage text below |
| `--format json\|yaml\|html\|csv\|text` | Output format |
| `--out <file>` | Write report body for html/csv/json/yaml |
| `--verbose` / `--quiet` | Logging |
| `--authorize YES` | Required for mutating / some live probes |

Exit codes: `0` ok · `1` usage/error · `2` authorization refused · `3` invalid input.

## Discovery & assessment

```
discover --path <dir> [--deep|--no-deep] [--runtime --pid <n> --authorize YES]
discovery run --path <dir> [--collectors certificates[,…]] [--tls host:port --authorize-tls YES] [--passive <dir>] [--out <file.json>]
discovery plan --path <dir> [--collectors …] [--posture baseline|elevated|emergency] [--out <file.json>]
discovery ri --path <dir> [--collectors …] [--posture baseline|elevated|emergency] [--authorize-ri-feed YES] [--out <file.json>]
discovery reassess --path <dir> [--collectors …] [--posture baseline|elevated|emergency] [--include-ri] [--authorize-ri-feed YES] [--out <file.json>]
discovery passive import --input <telemetry-dir> [--out <file.json>]
discovery passive verify --inventory <inventory.json> | --manifest <manifest.json>
inventory --path <dir>
assess --path <dir> [--weights <json>] [--posture baseline|elevated|emergency]
report --path <dir> [--weights <json>] [--posture …] [--format …] [--out <file>]
maturity --path <dir> [--posture …]
certificates inspect --path <dir>
tls assess --path <dir>
tls endpoint --host <name> --authorize YES [--port 443] …
data inspect --path <dir>
ssh assess --path <dir>
plan --path <dir> [--weights <json>] [--posture …]
hsm probe|provision --label <name>
kms create --alias <name>
kms status
custody status
```

**Authz note:** live TLS endpoint uses `--authorize YES`; discovery TLS probe uses `--authorize-tls YES`. Do not demo unbounded live scans.

## Interop

```
cbom export --path <dir> [--out <file.json>]
cbom import --file <cbom.json>
cbom validate --file <cbom.json> [--schema]
adapter pqcscan parse --file <scan.json>
adapter oqs probe
evidence package|verify …
pilot evidence --path <dir> …
```

**CBOM flag precision (IR caveat):** `export` → `--path`; `validate` → `--file`.

## Crypto / providers

```
compatibility · algorithms · providers · openssl probe · selftest · kats
phase3 evaluate · policy packs|show --pack <id>
```

Selftest tip: `fips1403ModuleValidated: false` — FIPS 203/204 algorithm families ≠ FIPS 140-3 module validation.

## Migration

```
migration simulate [--message <text>] [--phase <phase>]
migration execute --message <text> --authorize YES [--phase <phase>]
migration proof|status
migration rollback --authorize YES
migration target --kind database-tde|backup-kek|cloud-kms|certificate|tls-terminator|application-envelope
```

Tip: simulate → `dryRun:true`; execute without authorize → `Refusing execute without --authorize YES`.

## Enterprise helpers / CVR / CRI (lab)

Enterprise: `certificates plan`, `tls hybrid`, `validate`, `orchestrate [--authorize YES]`, `estate assess`, `pilot validate`, …  
CVR Phase 2/3 and CRI research commands exist (`cvr …`, `cri …`) — **Usable-lab**; retain CRI-00 EXTERNAL_HOLD; not org-authoritative.

Phases: `rsa-legacy`, `hybrid-dual`, `pq-primary`, `pq-only`. Local-first: discovery and reports stay on this machine unless you copy `--out` files.
