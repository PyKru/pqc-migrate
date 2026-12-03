# CRI-DISCOVERY-APACHE-TLS-01 — Operator guide (`apache-tls`)

## Run against the lab fixture

```bash
npx vitest run tests/unit/discovery-engine/apache-tls-discovery-01.test.ts
npx vitest run tests/unit/discovery-engine/conformance/conformance-harness.test.ts
```

CLI:

```bash
npm run pqc -- discovery run --path examples/discovery-lab/apache-tls --collectors apache-tls
```

Programmatic:

```ts
import { runDiscovery } from "discovery"; // or capabilities/discovery

const inv = await runDiscovery({
  filesystemRoots: ["examples/discovery-lab/apache-tls"],
  includeCollectors: ["apache-tls"],
});
```

`apache-tls` is in the default collector set when `includeCollectors` is omitted.

## What you get

| Field | Value |
|---|---|
| `collectorId` | `apache-tls` |
| `collectionSourceKind` | `filesystem_apache_tls` |
| Provenance `sourceKind` | `automated_harness` (never the collection profile) |
| Observation kind | `PARSED_FROM_CONFIGURATION` |
| Asset type | `configuration` |
| Confidence band | `tls-config-declared` |
| Metadata | protocols, ciphers, SSL flags, path refs, includedFiles |

## Operator honesty

- `SSLCertificate*` / CA path values are **references only** — this collector does not open them.
- Declared ciphers/protocols are **not** negotiated handshake results.
- Config on disk ≠ runtime-loaded `httpd` process state.
- Bounded `Include` / `IncludeOptional` only; shell/env/`$()` Includes are **refused** (`INCLUDE_REFUSED`).
- Empty/`NO_FILES` results are **not** proof the estate has no Apache TLS.
- Partial failures mean **incomplete** coverage for those candidates — not fabricated completeness.
- Sibling of `tls-config` (nginx/HAProxy) — not a generic multi-server config framework.

## Out of scope

Live Kubernetes API · live cloud APIs · SoftHSM/hardware claims · private-key inventory · production cert replace · CL-06 reopen · Model A/B merge · `CONTINUOUS_INGESTION_READY`.
