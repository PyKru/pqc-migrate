# CycloneDX CBOM interoperability

**Package version:** `0.1.0`  
**Schema:** CycloneDX **1.6** (`bomFormat: CycloneDX`, cryptographic-asset components)  
**Principle:** PQC Migrate does not need to discover everything itself — it normalizes cryptographic intelligence (including CBOM) into actionable, explainable, verifiable planning outputs.

---

## Scope

| Direction | CLI | Module |
|-----------|-----|--------|
| Export | `npm run pqc -- cbom export --path <dir> [--out file.json]` | `core/interop/cbom/export.ts` |
| Validate | `npm run pqc -- cbom validate --file <cbom.json>` | `core/interop/cbom/validate.ts` |
| Import | `npm run pqc -- cbom import --file <cbom.json>` | `core/interop/cbom/ingest.ts` |

Evidence packages also embed `cbom.json` via `npm run evidence:package`.

---

## Mapping (standard fields first)

| PQC Migrate source | CycloneDX field |
|--------------------|-----------------|
| Algorithm name | `component.name` + `cryptoProperties.assetType=algorithm` |
| Key size / parameter set | `algorithmProperties.parameterSetIdentifier` |
| Certificate subject/issuer/validity | `certificateProperties.*` |
| TLS / SSH assessment | `cryptoProperties.assetType=protocol` + `protocolProperties` |
| bom-ref / relationships | `bom-ref`, `dependencies[].ref/dependsOn` |

**Namespaced properties** (`pqcmigrate:*`) are used only when no standard field exists. **Two emission paths** — do not conflate:

| Path | Confidence emission | SoT |
|------|---------------------|-----|
| **Discovery inventory → CBOM** (`discoveryInventoryToCbom` / `pqc discovery run --preserve-evidence` / `cbom from-inventory`) | **Per-evidence only.** Asset-level max `pqcmigrate:confidence` is **not** emitted. Emits `pqcmigrate:confidencePolicy=per-evidence-only` plus indexed `pqcmigrate:evidence.{i}.confidence` (and optional `.confidenceBand`). COLLECT-05 / CL-06 closed. | `capabilities/discovery/cbom-aggregation.ts` · `docs/cri-collect-05/aggregation-contract.md` · [`discovery-operator-sot-01/cbom-confidence-contract.md`](./discovery-operator-sot-01/cbom-confidence-contract.md) |
| **Legacy assessment / estate interop export** (`core/interop/cbom/export.ts` — dep/cert/finding mappers) | May still attach component-level `pqcmigrate:confidence` from assessment inputs | `core/interop/cbom/export.ts` |

Other common namespaced props (path-dependent):

- `pqcmigrate:assessment-status` (legacy assessment export)
- `pqcmigrate:evidence-reference` / `pqcmigrate:source-path` / `pqcmigrate:origin` (`local-discovery` \| imported tool name)
- Discovery path also emits `pqcmigrate:evidenceCount`, `pqcmigrate:bridgedEvidenceCount`, and per-slot provenance digests / trustClass (verbatim — never elevated)

**Preserve orthogonal axes** (do not collapse): confidence ≠ completeness ≠ integrity ≠ status ≠ identity ≠ assurance. See the discovery-operator confidence contract.

**Explicitly unmapped** (recorded in export `unmapped` list, not silently invented as CBOM fields): `migrationPriority`, `dataSensitivity`.

Private keys and credentials are **never** exported (`pqcmigrate:private-keys-included=false`).

---

## Validation

Two layers:

| Layer | Command / API | Coverage |
|-------|---------------|----------|
| **Structural (local subset)** | `npm run pqc -- cbom validate --file <cbom.json>` · `validateCbomDocument` | bomFormat, specVersion, serialNumber `urn:uuid:`, metadata.timestamp, component shape, cryptoProperties for cryptographic-asset |
| **Authoritative (official JSON Schema)** | `npm run pqc -- cbom validate --file <cbom.json> --schema` · `validateCbomAgainstOfficialSchema` · `npm run cbom:schema-validate` | Pinned CycloneDX **1.6** schema (`core/interop/cbom/schemas/`) via AJV — ADV-DISC-008 |

Malformed or unsupported `specVersion` values fail with actionable `path: message` errors. CI job `cbom-schema` runs the authoritative harness on every PR (≠ BENCH-04 workloads).

`$schema` on exports points at `http://cyclonedx.org/schema/bom-1.6.schema.json`. Certificate `signatureAlgorithmRef` values are **bom-refs** to companion algorithm components; the human-readable algorithm name is retained under `pqcmigrate:certificateSignatureAlgorithm`.

---

## Ingestion rules

1. Validate before normalize.  
2. Preserve producer tool/version from `metadata.tools`.  
3. Dedupe on `bom-ref` (and content id).  
4. Non-cryptographic or unrecognized asset types → `unsupportedComponents` (visible, not dropped).  
5. Round-trip: export → ingest preserves cryptographic-asset `bom-ref`s (`roundTripCbomRefs`).

---

## Related

- Roadmap history: [`cbom-interoperability-roadmap.md`](./cbom-interoperability-roadmap.md)  
- Adapters: [`adapter-architecture.md`](./adapter-architecture.md)  
- Validation matrix: [`interoperability-validation.md`](./interoperability-validation.md)
