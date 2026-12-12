# CycloneDX CBOM interoperability

**Package version:** `0.1.0`  
**Schema:** CycloneDX **1.6** and **1.7** (authoritative 1.7 schema pin **1.7.2**)  
**Default export `specVersion`:** `1.7` (1.7.2 is a schema patch — wire value stays `1.7`)  
**Principle:** PQC Migrate does not need to discover everything itself — it normalizes cryptographic intelligence (including CBOM) into actionable, explainable, verifiable planning outputs.

---

## Scope

| Direction | CLI | Module |
|-----------|-----|--------|
| Export | `npm run pqc -- cbom export --path <dir> [--out file.json] [--spec-version 1.6\|1.7]` | `core/interop/cbom/export.ts` |
| Validate | `npm run pqc -- cbom validate --file <cbom.json> [--schema]` | `core/interop/cbom/validate.ts` + `schema-validate.ts` |
| Import | `npm run pqc -- cbom import --file <cbom.json>` | `core/interop/cbom/ingest.ts` |
| Convert | (API) `convertCbomSpecVersion(doc, "1.6"\|"1.7")` | `core/interop/cbom/convert.ts` |
| XML | (API) `serializeCbomToXml` / `parseCbomFromXml` | `core/interop/cbom/xml.ts` |

Evidence packages also embed `cbom.json` via `npm run evidence:package`.

---

## Mapping (standard fields first)

| PQC Migrate source | CycloneDX field |
|--------------------|-----------------|
| Algorithm name | `component.name` + `cryptoProperties.assetType=algorithm` |
| Algorithm family (1.7) | `algorithmProperties.algorithmFamily` (cryptography-defs registry) |
| Key size / parameter set | `algorithmProperties.parameterSetIdentifier` |
| Elliptic curve (1.7) | `algorithmProperties.ellipticCurve` (registry); 1.6 may use deprecated `curve` |
| Certificate subject/issuer/validity | `certificateProperties.*` |
| Certificate signature algorithm | **1.7:** `relatedCryptographicAssets[{type:signatureAlgorithm,ref}]` · **1.6:** deprecated `signatureAlgorithmRef` |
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
- `pqcmigrate:cbom-spec-version` (wire version emitted)
- Discovery path also emits `pqcmigrate:evidenceCount`, `pqcmigrate:bridgedEvidenceCount`, and per-slot provenance digests / trustClass (verbatim — never elevated)

**Preserve orthogonal axes** (do not collapse): confidence ≠ completeness ≠ integrity ≠ status ≠ identity ≠ assurance. See the discovery-operator confidence contract.

**Explicitly unmapped** (recorded in export `unmapped` list, not silently invented as CBOM fields): `migrationPriority`, `dataSensitivity`.

Private keys and credentials are **never** exported (`pqcmigrate:private-keys-included=false`).

---

## Validation

Two layers:

| Layer | Command / API | Coverage |
|-------|---------------|----------|
| **Structural (local subset)** | `npm run pqc -- cbom validate --file <cbom.json>` · `validateCbomDocument` | bomFormat, specVersion (`1.6`\|`1.7`), serialNumber `urn:uuid:`, metadata.timestamp, component shape, cryptoProperties, relatedCryptographicAssets shape |
| **Authoritative (official JSON Schema)** | `npm run pqc -- cbom validate --file <cbom.json> --schema` · `validateCbomAgainstOfficialSchema` · `npm run cbom:schema-validate` | Pinned CycloneDX **1.6** and **1.7.2** schemas (`core/interop/cbom/schemas/`) via AJV — ADV-DISC-008 |

Malformed or unsupported `specVersion` values (e.g. `1.8`) fail with actionable `path: message` errors. CI job `cbom-schema` runs the authoritative harness on every PR (≠ BENCH-04 tip honesty land).

`$schema` on exports points at `bom-1.6.schema.json` or `bom-1.7.schema.json` matching `specVersion`.

### Conversion honesty

`convertCbomSpecVersion` preserves `bom-ref` identity. **1.7→1.6 is lossy** when 1.7-only fields (`algorithmFamily`, lifecycle state, cipherSuites, unmappable related types, `key-wrap` primitive, …) cannot be represented — losses are listed explicitly (`lossy: true`); nothing is silently dropped without a loss record.

---

## Ingestion rules

1. Validate before normalize (accepts 1.6 and 1.7).  
2. Preserve producer tool/version from `metadata.tools`.  
3. Dedupe on `bom-ref` (and content id).  
4. Non-cryptographic or unrecognized asset types → `unsupportedComponents` (visible, not dropped).  
5. Round-trip: export → ingest preserves cryptographic-asset `bom-ref`s (`roundTripCbomRefs`).  
6. Provenance includes `specVersion`.

---

## Downstream consumers (evidence-gated)

See [`docs/cbom-1.7-consumer-matrix.md`](./cbom-1.7-consumer-matrix.md). Do **not** claim production interop with Dependency-Track / CBOMkit / CycloneDX CLI without recorded version probes.

---

## Related

- Roadmap history: [`cbom-interoperability-roadmap.md`](./cbom-interoperability-roadmap.md)  
- Adapters: [`adapter-architecture.md`](./adapter-architecture.md)  
- Validation matrix: [`interoperability-validation.md`](./interoperability-validation.md)  
- Mission: CRI-CBOM-017 / CYCLE-029
