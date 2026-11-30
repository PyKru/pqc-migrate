# Discovery ↔ CBOM integration

**Spec:** CycloneDX **1.6** (`core/interop/cbom`)

## Export

`discoveryInventoryToCbom(inventory)` maps each `CryptographicAsset` to a `cryptographic-asset` component with:

- Standard `cryptoProperties` (algorithm / certificate / protocol)
- `pqcmigrate:*` properties for observationKind, quantumClassification, migrationPriority, sources, confidence

## Import

Existing `cbom import` / `validate` remain the ingestion path for external CBOMs. Discovery export is validated with `validateCbomDocument`.

## Limitations

- Round-trip of every proprietary field is not guaranteed.
- Dependency `bom-ref` graph is flat (one node per asset) in v1.
- Does not claim full CycloneDX tooling certification.
