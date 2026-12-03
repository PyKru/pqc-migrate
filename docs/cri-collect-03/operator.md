---
cursor:
  subagentId: "bc-2865aeed-833e-52e3-85fb-b6083405089e"
---

# CRI-COLLECT-03 — Operator notes (`tls-config`)

## Run against the lab fixture

```bash
npx vitest run tests/unit/discovery-engine/tls-config-collect-03.test.ts
```

Programmatic:

```ts
import { runDiscovery } from "discovery"; // or capabilities/discovery

const inv = await runDiscovery({
  filesystemRoots: ["examples/discovery-lab/tls-config"],
  includeCollectors: ["tls-config"],
});
```

`tls-config` is also in the default collector set when `includeCollectors` is omitted.

## What you get

| Field | Value |
|---|---|
| `collectorId` | `tls-config` |
| `collectionSourceKind` | `filesystem_tls_config` |
| Provenance `sourceKind` | `automated_harness` (never the collection profile) |
| Observation kind | `PARSED_FROM_CONFIGURATION` |
| Asset type | `configuration` |
| Metadata | `declaredTlsProtocols`, `declaredCipherSuites`, path refs |

## Operator honesty

- Declared `ssl_certificate` / `crt` paths are **references only** — this collector does not open them.
- Declared ciphers/protocols are **not** negotiated handshake results.
- Config on disk ≠ runtime-loaded terminator state.
- Empty/`NO_FILES` results are **not** proof the estate has no TLS terminators.
- Partial failures (oversized, private-key refuse) mean **incomplete** coverage for those candidates.

## Out of scope

Live Kubernetes API · live cloud APIs · SoftHSM/hardware claims · private-key inventory · production cert replace.
