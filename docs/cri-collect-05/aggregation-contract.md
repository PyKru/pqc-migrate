# CRI-COLLECT-05 — CBOM multi-observation aggregation contract

| Field | Value |
|---|---|
| Status | Normative for bridge implementation |
| Schema | CycloneDX **1.6** only — no version bump |
| SoT | `capabilities/discovery/cbom-bridge.ts` + `cbom-aggregation.ts` |
| Closes | CL-06 / K2-06 (first-bridged-only) |

## 1. Distinct identities

| Identity | Stable key | CBOM representation |
|---|---|---|
| **Source** | `collectionSourceKind` + `sourceReference` (+ optional `contentFingerprint`) | Per-evidence props; never rewritten into `EvidenceProvenance.sourceKind` |
| **Observation** | `observationId` (inventory) | `pqcmigrate:evidence.{i}.observationId` when known; asset-level `pqcmigrate:observationIds` lists all |
| **Asset** | `assetId` via `computeAssetId` | Component `bom-ref` = `pqcmigrate:discovery:{assetId}` |
| **Evidence row** | Deterministic index `i` over sorted evidence (see §3) | Property namespace `pqcmigrate:evidence.{i}.*` |
| **Provenance** | `sharedProvenance.id` | `pqcmigrate:evidence.{i}.sharedProvenanceId` when bridged |
| **Relationship** | Evidence-backed `relatedAssetIds` / `signatureAlgorithmRef` only | `dependencies[].dependsOn` + `pqcmigrate:relatedAssetIds` (sorted ids; CBOM-EX-002) |
| **Component** | `bom-ref` | Cryptographic-asset + companion algorithm components |

Unbridged evidence (no `sharedProvenance`) **still emits** an evidence slot with `bridged=false`. Missing overlay ≠ forged and ≠ discard.

## 2. Dedupe keys (export-time)

| Entity | Dedupe key | Rule |
|---|---|---|
| Asset component | `bom-ref` | One component per inventory asset |
| Algorithm companion | `algorithmBomRef(name)` | Shared across assets; no duplicate refs |
| Evidence slot | Sorted evidence identity (§3) | All rows emitted; identical content still listed once per inventory row (inventory is SoT) |
| Dependency edge | `(ref, dependsOn sorted unique)` | Only targets that exist as components |

Export **must not** collapse multiple evidence rows into one property set.

## 3. Deterministic evidence ordering

For each asset, evidence is sorted ascending by tuple:

1. `collectorId`
2. `observedAt`
3. `sourceReference`
4. `contentFingerprint` (empty string if absent)
5. `sharedProvenance?.id` (empty if unbridged)
6. `method`
7. stable tie-break: JSON of `{confidence, observationKind, collectionSourceKind}`

Index `i` is `0..n-1` after sort. Component arrays and `dependencies` are ordered by `bom-ref` ascending. Re-running export on the same inventory yields byte-identical property ordering (idempotent).

## 4. Per-evidence property emission

For every evidence row `i` (bridged or not):

| Property | Required when |
|---|---|
| `pqcmigrate:evidence.{i}.collectorId` | always |
| `pqcmigrate:evidence.{i}.collectorVersion` | always |
| `pqcmigrate:evidence.{i}.observationKind` | always |
| `pqcmigrate:evidence.{i}.method` | always |
| `pqcmigrate:evidence.{i}.sourceReference` | always |
| `pqcmigrate:evidence.{i}.confidence` | always (ordinal band score — not elevated) |
| `pqcmigrate:evidence.{i}.confidenceBand` | when present on row |
| `pqcmigrate:evidence.{i}.bridged` | always (`true` \| `false`) |
| `pqcmigrate:evidence.{i}.collectionSourceKind` | when present |
| `pqcmigrate:evidence.{i}.contentFingerprint` | when present |
| `pqcmigrate:evidence.{i}.observationId` | when mappable from `asset.observationIds` / notes — else omitted |
| `pqcmigrate:evidence.{i}.sharedProvenanceId` | bridged |
| `pqcmigrate:evidence.{i}.sharedProvenanceSourceKind` | bridged |
| `pqcmigrate:evidence.{i}.sharedEvidenceTrustClass` | bridged — **verbatim**, never upgraded |
| `pqcmigrate:evidence.{i}.sharedEvidenceDigestSha256` | bridged |

Asset-level:

| Property | Rule |
|---|---|
| `pqcmigrate:evidenceCount` | `n` = evidence.length |
| `pqcmigrate:bridgedEvidenceCount` | count of bridged rows |
| `pqcmigrate:observationIds` | all observation ids, stable join |
| `pqcmigrate:confidence` | **Removed as max-collapse.** Emit `pqcmigrate:confidencePolicy=per-evidence-only` instead |
| Legacy first-row aliases (`pqcmigrate:sharedProvenanceId` without index, …) | **Not emitted** — CL-06 defect path retired |

HMAC / custody MAC secrets never appear in BOM properties.

## 5. Relationships (evidence only)

Allowed `dependsOn` edges:

1. Asset → related asset when `relatedAssetIds` contains an id whose component exists in this document.
2. Certificate asset → algorithm companion via `signatureAlgorithmRef` (ADV-DISC-001/008).

Forbidden:

- Inferring runtime / negotiated TLS relationships from static `tls-config` path strings.
- Inventing cross-collector edges not present as `relatedAssetIds` or signature refs.
- Elevating trust because multiple collectors agree.

## 6. Trust / quarantine honesty

| Input | Export behavior |
|---|---|
| Bridged `trustClass` | Copied verbatim per evidence slot |
| Unbridged row | `bridged=false`; no invented `locally_reproducible` |
| Conflicting trust classes across rows | All retained; no winner |
| Quarantined / unknown research sources (out of Model B scope) | Not auto-trusted; not imported as certified |

`provenanceImpliesCertification` remains `false`. Provenance ≠ INV-CUST CONFIRMED.

## 7. Re-export / round-trip

`discoveryInventoryToCbom(inventory)` is a pure function of the inventory. Re-export retains:

- All evidence digests and provenance ids
- All observation ids
- Relationship refs that still resolve

Ingest of discovery CBOM (`core/interop/cbom/ingest.ts`) preserves `bom-ref` + namespaced properties. CBOM-EX-002 additionally parses Wire→DTO enrichments when present — `dependsOnBomRefs` from `dependencies[]`, `relatedDiscoveryAssetIds` from `pqcmigrate:relatedAssetIds`, and typed `evidenceSlots` / `confidencePolicy` from COLLECT-05 props — without inventing edges or reconstructing Model B inventory (not a parallel ingest SoT).

CBOM-EX-004 extends typed identity enrichments when present — `discoveryAssetId` (from bom-ref), `observationKind`, `observationIds`, `fingerprintSha256` (emitted only when inventory has fingerprint) — and provides `scoreDiscoveryCbomFieldFidelity` (`capabilities/discovery/cbom-field-fidelity.ts`) as an explicit Inventory→wire→DTO field map (interop scoring only; still not Model B reconstruct).

CBOM-EX-006 closes discovery `dependsOnBomRefs` **bijection** (L-DEPENDS-ON-SCORE-SUBSET), scores certificate signature-algorithm companion dependsOn, emits/ingests `protocolProperties.cipherSuites` **only** when inventory has `protocol` + `negotiatedCipher` (typed DTO `cipherSuiteNames`; never invent), and bumps the field-fidelity cycle id to **CBOM-EX-006**.

CBOM-EX-015 extends the same scorer with Wire→DTO axes for `algorithmFamily`, `ellipticCurve` (or deprecated `curve`), and `parameterSet` (`parameterSetIdentifier` on wire) — match living bridge emission only; **never invent** when wire `algorithmProperties` omit them. Cycle id **CBOM-EX-015**. Still not Model B reconstruct · not ADR 0002 A/B merge · not JWKS reopen.

CBOM-EX-018 extends typed ingest + field-fidelity for namespaced posture props `pqcmigrate:quantumClassification`, `pqcmigrate:migrationPriority`, and `pqcmigrate:roles` — Wire→DTO only; **never invent** when omitted. Cycle id **CBOM-EX-018**. Still not Model B reconstruct.

CBOM-EX-020 extends typed ingest + field-fidelity for wire `algorithmProperties.executionEnvironment`, `implementationPlatform`, `cryptoFunctions`, `classicalSecurityLevel`, and `nistQuantumSecurityLevel` — Wire→DTO only; **never invent** when omitted. Cycle id **CBOM-EX-020**. Still not Model B reconstruct · not ADR 0002 A/B merge · not JWKS reopen · not convert-loss reopen (see CBOM-EX-019).

CBOM-EX-025 extends field-fidelity for `pqcmigrate:source-path` → DTO `sourcePath` and numeric-only `parameterSetIdentifier` → DTO `keySize` — Wire→DTO only; **never invent** when omitted or non-numeric. Cycle id **CBOM-EX-025**. Still not Model B reconstruct · not JWKS reopen.

CBOM-EX-029 extends typed ingest + field-fidelity for namespaced `pqcmigrate:detectionCategory`, `pqcmigrate:negotiatedKeyExchange`, and `pqcmigrate:selectedKeyExchangeGroup` — Wire→DTO only; **never invent** when omitted. Cycle id **CBOM-EX-029**. Still not Model B reconstruct · not JWKS reopen.

## 8. Schema compatibility analysis (no upgrade shortcut)

| Option | Decision |
|---|---|
| Bump CycloneDX > 1.6 | **Rejected** — unnecessary for multi-evidence; breaks pin / ADV-DISC-008 |
| Top-level `declarations.evidence` | Deferred — heavier semantic claim surface; not required to close CL-06 |
| Component `evidence.occurrences` | Deferred — oriented to file occurrence identity, not Option A provenance |
| Namespaced indexed properties on 1.6 | **Selected** — schema-valid (`properties` allow duplicate/custom names); preserves digests without schema fork |

Official schema validation (`validateCbomAgainstOfficialSchema`) remains required for discovery-lab and adversarial fixtures.

## 9. CLI preserve contract

| Command | Flag | Behavior |
|---|---|---|
| `discovery run` | `--preserve-evidence` (default **on**) | CBOM side-car includes all evidence slots |
| `discovery run` | `--no-preserve-evidence` | **Rejected** (exit ≠ 0) — cannot re-enable CL-06 discard |
| `cbom from-inventory` | `--file` / `--out` | Re-export inventory → CBOM with full aggregation |
| `cbom validate --schema` | unchanged | Authoritative 1.6 check |

## 10. Acceptance probes (engineering)

1. ≥10 evidence observations across ≥2 collectors on one synthetic multi-observation fixture — all slots present (CL-06).
2. Two exports of same inventory → identical component/property ordering.
3. Unbridged row retained with `bridged=false`.
4. No `Math.max` confidence elevation at asset level.
5. Official schema validate passes.
6. No Model A/B merge; holds unchanged.
