# CRI-COLLECT-05 — Operator runbook

## Export discovery inventory + CBOM (preserve all evidence)

```bash
npm run pqc -- discovery run \
  --path ./examples/discovery-lab \
  --collectors certificates,ssh,kubernetes-tls,tls-config \
  --out /tmp/discovery-inventory.json \
  --preserve-evidence
```

Writes:

- `/tmp/discovery-inventory.json` — Model B inventory
- `/tmp/discovery-inventory.cbom.json` — CycloneDX 1.6 CBOM with per-evidence slots

`--preserve-evidence` is **default-on**. `--no-preserve-evidence` is **rejected**.

## Re-export from a saved inventory

```bash
npm run pqc -- cbom from-inventory \
  --file /tmp/discovery-inventory.json \
  --out /tmp/reexport.cbom.json
```

Re-export retains provenance digests, observation ids, and evidence-backed dependency refs.

## Validate (authoritative schema)

```bash
npm run pqc -- cbom validate --file /tmp/reexport.cbom.json --schema
```

Expect `ok: true`, `specVersion: "1.6"`, `authoritative: true`.

## Reading multi-observation props

For each discovery asset component:

| Property | Meaning |
|---|---|
| `pqcmigrate:evidenceCount` | Total evidence rows |
| `pqcmigrate:bridgedEvidenceCount` | Rows with Option A `sharedProvenance` |
| `pqcmigrate:confidencePolicy` | Always `per-evidence-only` |
| `pqcmigrate:evidence.{i}.*` | Per-row collector, digest, trustClass, bridged flag |

`bridged=false` means unbridged — **not** forged and **not** trusted-by-default. Provenance never implies INV-CUST CONFIRMED or certification.

## Regression tests

```bash
npx vitest run tests/unit/discovery-engine/cri-collect-05-cbom-aggregation.test.ts
```

## Holds

No live cluster/cloud collection, no Model A/B merge, no continuous-ingestion readiness claim.
