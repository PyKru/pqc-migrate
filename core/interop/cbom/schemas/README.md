# Pinned CycloneDX CBOM schemas (1.6 + 1.7.2)

Offline copies of the official CycloneDX specification schemas used for
**authoritative** CBOM validation (ADV-DISC-008 / `DISC-ADV-008-SCHEMA` + CRI-CBOM-017).

| File | Role |
|------|------|
| `bom-1.6.schema.json` | CycloneDX 1.6 BOM JSON Schema |
| `bom-1.7.schema.json` | CycloneDX 1.7 BOM JSON Schema (pin **1.7.2**) |
| `cryptography-defs.schema.json` | 1.7 algorithmFamily / ellipticCurve registries |
| `cryptography-defs.json` | Companion cryptography definitions data |
| `bom-1.6.xsd` / `bom-1.7.xsd` | Official XML schemas (1.7.2 fixes protocol `relatedCryptographicAssets`) |
| `spdx.schema.json` | SPDX license-id dependency of the BOM schema |
| `jsf-0.82.schema.json` | JSON Signature Format dependency |
| `PINNED.json` | Provenance pin (source tree + versions) |

**Sources:**
- https://github.com/CycloneDX/specification/tree/1.6/schema
- https://github.com/CycloneDX/specification/tree/1.7.2/schema

**License:** Apache-2.0 (CycloneDX schemas)

Wire `specVersion` remains `1.6` or `1.7` — **1.7.2 is a schema patch**, not a distinct `specVersion`.

These files are intentionally vendored so CI and local `npm run cbom:schema-validate`
do not depend on network fetch. This is **not** the BENCH-04 tip-honesty track.
