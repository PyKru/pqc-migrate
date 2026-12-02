# Pinned CycloneDX 1.6 JSON schemas

Offline copies of the official CycloneDX specification schemas used for
**authoritative** CBOM validation (ADV-DISC-008 / `DISC-ADV-008-SCHEMA`).

| File | Role |
|------|------|
| `bom-1.6.schema.json` | CycloneDX 1.6 BOM JSON Schema |
| `spdx.schema.json` | SPDX license-id dependency of the BOM schema |
| `jsf-0.82.schema.json` | JSON Signature Format dependency |
| `PINNED.json` | Provenance pin (source tree + version) |

**Source:** https://github.com/CycloneDX/specification/tree/1.6/schema  
**License:** Apache-2.0 (CycloneDX schemas)

These files are intentionally vendored so CI and local `npm run cbom:schema-validate`
do not depend on network fetch. This is **not** the BENCH-04 CBOM interoperability
workload track.
