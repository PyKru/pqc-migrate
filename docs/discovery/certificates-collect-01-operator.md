# Certificates filesystem vertical (CRI-COLLECT-01)

Operator guide for the **certificates** Model B collector with optional shared
evidence provenance overlay. Tip context: post-transform `main` + collect-01
Phase 3 slice.

## What this is

- Local filesystem X.509 discovery (`DIRECTLY_OBSERVED`, method `x509-parse`).
- Emits Model B inventory (`DiscoveryRunResult`) with:
  - `collectionSourceKind: "filesystem_x509"` on certificate evidence
  - optional `sharedProvenance` (`EvidenceProvenance`, trustClass
    `locally_reproducible`, provenance `sourceKind: automated_harness`)
  - `executionState` derived from collector failures
- INV-CUST custody receipts still mint from **verified file bytes** when
  `sourceReference` + `contentFingerprint` are present.

## What this is not

- Not the only FS fingerprint collector (**ssh** also fingerprints); this
  vertical is the strongest **DIRECTLY_OBSERVED X.509** lab path.
- Not a certification or third-party attestation.
- Shared provenance **does not** authorize exposure `CONFIRMED` — INV-CUST
  HMAC over re-read bytes remains the gate.
- Does not open tls-endpoint / passive-network / cloud collectors / Model A
  merge / product rename.

## Disambiguation: two different `sourceKind` concepts

| Field | Where | Example |
|---|---|---|
| `collectionSourceKind` | `DiscoveryEvidence` | `filesystem_x509` |
| `EvidenceProvenance.sourceKind` | shared provenance overlay | `automated_harness` |

Never write `filesystem_x509` into `EvidenceProvenance.sourceKind`.

## CLI

```bash
# Certificates-only vertical (recommended for this slice)
npm run pqc -- discovery run --path ./examples/discovery-lab/certs \
  --collectors certificates --out /tmp/certs-inventory.json

# Default multi-collector lab run (unchanged)
npm run pqc -- discovery run --path ./examples/discovery-lab --out /tmp/inv.json
```

`--out` also writes a sibling `.cbom.json` with additive per-evidence provenance
pointer properties (`pqcmigrate:evidence.{i}.sharedProvenanceId`, digest,
trustClass, `collectionSourceKind` — CRI-COLLECT-05). No custody MAC secrets
are embedded in the BOM.

## Execution state

| State | Meaning |
|---|---|
| `COMPLETED` | Selected collectors finished without partial/failed/skipped rows |
| `COMPLETED_WITH_LIMITATIONS` | e.g. `MALFORMED_CERT` / `FILE_TOO_LARGE` partials |
| `FAILED` | Hard `failed` / `timeout` (including `COLLECTOR_CRASH`) |

Standing product `limitations[]` honesty banners alone do **not** force
`COMPLETED_WITH_LIMITATIONS`.

## Idempotency / dedupe

- `observationId` is deterministic from collector + cert fingerprint + signature
  algorithm + source path.
- Re-running on unchanged roots yields the same observation ids.
- `deduplicateAssets` merges same certificate material across paths into one
  `assetId` while retaining evidence rows.

## Malformed input

Candidate files (`.pem/.crt/.cer/.der` or name contains `cert`) that fail X.509
parse emit `CollectorFailure` with `code: MALFORMED_CERT`, `status: partial`.
The run continues.

## Honesty reminders

- Missing cert under scoped roots ≠ absence of certificates elsewhere.
- Ordinal confidence bands ≠ calibrated probability / risk / production accuracy.
- `provenanceImpliesCertification` is always false.
- Private keys are never collected; `private/` directories are skipped.
- Restore `docs/evidence/external/latest*` after `npm test` — do not commit churn.
