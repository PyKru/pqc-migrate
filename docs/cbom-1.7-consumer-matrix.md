# CycloneDX CBOM consumer matrix (CRI-CBOM-017)

**Status:** documentation + local schema evidence only  
**Date:** 2026-12-13  
**Product pin context:** dual CycloneDX **1.6** + **1.7** (schema patch **1.7.2**)

This matrix records **what was checked in-repo** and what remains **NE** (not evidenced).  
**Do not** treat rows marked NE as production-certified compatibility.

| Consumer | Version probed | Probe method | 1.6 | 1.7 / 1.7.2 | Unsupported / notes |
|----------|----------------|--------------|-----|-------------|---------------------|
| PQC Migrate structural validator | this tree | `validateCbomDocument` unit tests | **Pass** | **Pass** | Rejects `1.8+` |
| PQC Migrate AJV official schema | pinned `core/interop/cbom/schemas` | `validateCbomAgainstOfficialSchema` + `npm run cbom:schema-validate` | **Pass** (bom-1.6) | **Pass** (bom-1.7 + cryptography-defs @ 1.7.2) | — |
| PQC Migrate XML subset | this tree | `serializeCbomToXml` / `parseCbomFromXml` / protocol suites (EX-007) + oid/cert/version (EX-009) + relatedCryptoMaterialProperties (EX-011) + algo platform/security levels (EX-013) + executionEnvironment/cryptoFunctions (EX-017) + cert identity/validity/format (EX-022) + algo family/curve/primitive (EX-024) + cert signatureAlgorithmRef/subjectPublicKeyRef (EX-027) | Round-trip ST | Round-trip ST; XSD via `xmllint` when available else **NE** | Not a full CycloneDX XML suite; never private/secret key bytes |
| CycloneDX CLI | **v0.33.1** (linux-x64 release binary, agent probe 2026-12-12) | `cyclonedx validate --input-file` on sample-estate export | **Pass** (JSON) | **Pass** (JSON `specVersion=1.7`) | Subset XML from `serializeCbomToXml` **failed** CLI XML validate — JSON is evidenced; full XML interchange **NE**. Not pinned into CI image. |
| Dependency-Track | — | — | **NE** | **NE** | No live DT instance authorized |
| CBOMkit | — | public docs only | Plausible 1.6 ingest (**NE** live) | Public epic for 1.7 emit; consume **NE** | See BENCH-01 interop report |
| CBOMkit-Theia | — | — | **NE** | **NE** | No fixture exchange |
| PQC-MAT | — | — | **NE** live | **NE** | Prefer ingest over clone |

## 1.7 properties CRI emits (when known)

| Property | Emitted | Consumer caution |
|----------|---------|------------------|
| `algorithmFamily` | Yes when registry-mapped; XML serialize+parse round-trip (CBOM-EX-024); no invent when absent | Older 1.6-only tools ignore / may strip; loss locked on 1.7→1.6 (EX-023) |
| `ellipticCurve` / deprecated `curve` / `primitive` | Yes when registry-mapped; XML serialize+parse round-trip (CBOM-EX-024); no invent when absent | Prefer `ellipticCurve` over deprecated `curve`; `key-wrap`→`other` on 1.6 (EX-023) |
| `relatedCryptographicAssets` | Yes on certs (signatureAlgorithm); protocols when attached | 1.6 tools need conversion to deprecated refs |
| `certificateState` / extensions | Typed; emitted when source has data; XML serialize+parse round-trip (CBOM-EX-009) | Often empty on discovery path |
| `oid` / cert `serialNumber` / component `version` | Typed; XML serialize+parse round-trip (CBOM-EX-009) | Subset only — not full CycloneDX XML |
| `relatedCryptoMaterialProperties` | Typed; XML serialize+parse round-trip (CBOM-EX-011) for type/id/state/algorithmRef/relatedCryptographicAssets | Metadata refs only — never private/secret key material; discovery sparsely populated |
| `implementationPlatform` / `classicalSecurityLevel` / `nistQuantumSecurityLevel` | Typed; XML serialize+parse round-trip (CBOM-EX-013) | Often empty on discovery path; not a certification claim |
| `executionEnvironment` / `cryptoFunctions` | Typed; XML serialize+parse round-trip (CBOM-EX-017); no invent when absent | Often empty on discovery path; enum-mapped functions only |
| `cipherSuites` | Typed; XML serialize+parse round-trip (CBOM-EX-007); JSON emit when inventory has protocol+negotiatedCipher (EX-006, separate PR) | Loss recorded on 1.7→1.6; TLS assessor populate still sparse |
| `subjectName` / `issuerName` / `notValidBefore` / `notValidAfter` / `certificateFormat` / `certificateFileExtension` | Typed; XML serialize+parse round-trip (CBOM-EX-022); no invent when absent | Subset only — not full CycloneDX XML; discovery sparsely populated |
| `signatureAlgorithmRef` / `subjectPublicKeyRef` | Typed; XML serialize+parse round-trip (CBOM-EX-027); no invent when absent | Metadata refs only — never private key material; discovery sparsely populated |
| `subjectName` / `issuerName` / validity / `certificateFormat` / cert `serialNumber` Wire→DTO | Typed ingest + field-fidelity axes (CBOM-EX-031); no invent when absent | Complements XML locks (EX-022); discovery sparsely populated |
| TLS handshake companions + `discoverySources` Wire→DTO | Typed ingest + field-fidelity axes (CBOM-EX-032); no invent when absent | Complements EX-029 KEX spine |
| `algorithmMeaning` / `conflicts` / `certificateSignatureAlgorithm` / `negotiatedCipher` Wire→DTO | Typed ingest + field-fidelity axes (CBOM-EX-035); no invent when absent | Bridge already emits; DTO lag closed |
| Certificate `relatedCryptographicAssets` XML | Serialize+parse round-trip (CBOM-EX-036); no invent when absent | Complements EX-027/EX-034 related locks |
| Component `description` XML | Serialize+parse round-trip (CBOM-EX-037); no invent when absent | Subset only — not full CycloneDX XML |
| Component `externalReferences` XML | Serialize+parse round-trip (CBOM-EX-038); no invent when absent | type/url/comment subset; preserves ingest `evidenceReference` URL fallback after XML RT |
| Component `externalReferences` hashes/properties XML | Serialize+parse round-trip (CBOM-EX-045); no invent when absent | hashes alg/content + properties name/value on refs; preserves EX-038 url after RT; field-fidelity cycle stays **CBOM-EX-035** |
| Component `group` / `purl` / `licenses` XML | Serialize+parse round-trip (CBOM-EX-046); no invent when absent | SPDX id\|name license subset; whitespace-only omit (EX-050); not consumer certified; field-fidelity cycle stays **CBOM-EX-035** |
| Component `supplier` XML | Serialize+parse round-trip (CBOM-EX-047); no invent when absent | name/url organizationalEntity subset; not consumer certified |
| License `expression` XML | Serialize+parse round-trip (CBOM-EX-048); no invent when absent | Complements EX-046 id\|name; never invent expression from id |
| externalRef hashes/properties Wire→DTO | Typed ingest + fidelity axes (CBOM-EX-049); no invent when absent | Complements EX-045 XML; cycle stays **CBOM-EX-035** |
| Component `group` / `purl` / `licenses` Wire→DTO | Typed ingest + fidelity axes (CBOM-EX-050); no invent when absent | Complements EX-046 XML; cycle stays **CBOM-EX-035** |
| Convert identity periphery preserve | 1.6↔1.7 lossless for group/purl/licenses/supplier/ref-hashes (TRANSFORM-05) | Crypto loss locks unchanged |
| Component `cpe` / `swid` XML | Serialize+parse round-trip (TRANSFORM-05 WP-CBOM-CPE); no invent when absent | Subset only — **never invent CPE from algorithm names**; not consumer certified |
| Discovery manifest purl/license | Source-evidenced populate from package.json (TRANSFORM-05 WP-DISCOVERY-08) | Version/license only when manifest present; deps never inherit root license |
| Component `description` Wire→DTO | Typed ingest + field-fidelity axis (CBOM-EX-039); no invent when absent | Complements XML locks (EX-037); bridge emits `classificationReasons` joined; field-fidelity cycle stays **CBOM-EX-035** |
| Metadata `tools` XML | Serialize+parse round-trip (CBOM-EX-040); no invent when absent | type/name/version subset; preserves ingest `toolMeta` provenance after XML RT |
| Metadata `component` XML | Serialize+parse round-trip (CBOM-EX-041); no invent when absent | type/name/version subset; strips tools before match so nested tool components are not mistaken for root metadata.component |
| Metadata `properties` XML | Serialize+parse round-trip (CBOM-EX-042); no invent when absent | name/value subset; strips tools+component first; locks `pqcmigrate:private-keys-included` evidence claim after XML RT |
| Component `evidenceReference` Wire→DTO | Typed ingest + field-fidelity axis (CBOM-EX-043); no invent tls:// when omitted | Complements XML locks (EX-038); bridge emits `externalReferences[0].url` from endpoint; bom-ref fallback only when absent; field-fidelity cycle stays **CBOM-EX-035** |
| Certificate `certificateFileExtension` Wire→DTO | Typed ingest + field-fidelity axis (CBOM-EX-044); no invent when omitted | Complements XML locks (EX-022); prefer `certificateFileExtension` over deprecated `certificateExtension`; estate export emits when source path evidences extension; field-fidelity cycle stays **CBOM-EX-035** |
| Protocol `type` / `version` / related XML | Serialize+parse round-trip (CBOM-EX-034); no invent when absent | Complements EX-007 cipherSuites |
| `key-wrap` primitive | Mapped when algorithm name implies wrap | Becomes `other` on 1.6 conversion (lossy) |

## Holds

BENCH-04 tip honesty land remains **NOT APPROVED**. Independent tooling compatibility metric remains **NE** unless a future authorized probe lands evidence.
