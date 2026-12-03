---
cursor:
  subagentId: "bc-1b1363e1-ebb0-5499-9cd0-041a2634ae52"
---

# Kubernetes TLS Secrets (CRI-COLLECT-02) — operator notes

Filesystem inventory of `kubernetes.io/tls` Secret manifests for Model B discovery. **Not** a live cluster API collector.

## Run

```bash
# Lab fixture only
npx tsx -e "
import { runDiscovery } from './discovery';
const inv = await runDiscovery({
  filesystemRoots: ['examples/discovery-lab/k8s-tls'],
  includeCollectors: ['kubernetes-tls'],
});
console.log(inv.assets.map(a => ({
  id: a.assetId,
  alg: a.algorithm,
  kind: a.observationKind,
  src: a.evidence[0]?.collectionSourceKind,
  prov: a.evidence[0]?.sharedProvenance?.sourceKind,
})));
"
```

Or via existing CLI discovery roots that contain Secret YAML (collector is on the default include list).

## Honesty table

| Field | Value |
|---|---|
| `collectionSourceKind` | `filesystem_k8s_tls` |
| Provenance `sourceKind` | `automated_harness` (never `filesystem_k8s_tls`) |
| Observation kind | `PARSED_FROM_CONFIGURATION` |
| Private keys | Refused (`tls.key` never decoded) |
| Live K8s API | Not claimed |

## Holds

CRI-00 · Phase 3 / BENCH NOT_AUTHORIZED · no prod crypto · SoftHSM ≠ hardware.
