# BENCH-02-R3 Holdout Integrity Manifest

**Integrity status:** `NOT_SEALED`  
**Custody tag inherited from R2:** `OPERATOR_SEALED_IMPERFECT`

## Hashes (verified against current tree; originals unchanged)

| Artifact | SHA-256 |
|---|---|
| `docs/bench-02-r2-evaluation/corpus/primary-cases.json` | `f731b2c29f8f4baee7544053495eea65435f342403a5e98f08a43e2753d38b6a` |
| `docs/bench-02-r2-evaluation/holdout/sealed-holdout-labels.json` | `bb50e25dd3e8742c826fec93d2b4c148cb5e65973b86c541998570549baf3d5c` |
| `docs/bench-02-r2-evaluation/corpus/provisional-gold-labels.json` | `b0df8c9f6ca14178c2cea9d6b228d9e6e4c74fc1919121d30358fd39cc4f7ccd` |
| `docs/bench-02-r2-evaluation/evaluation-protocol.freeze.json` | `9095597d9b0cf4557d4e26ca228435c07266bf58845f49f142542cedf16f31d9` |

## Holdout case IDs (from R2 sealed file)

Recorded in `holdout-integrity-manifest.json` (machine-readable). Labels in that sealed file are **PROTOCOL_PROVISIONAL**, not independent human gold, and were visible to the R2 operator.

## Access log (R3)

| When | Actor | Action | Exposure |
|---|---|---|---|
| 2026-12-01 (R3) | BENCH-02-R3 operator | Read R2 holdout metadata for custody assessment | Confirm contents already in published repo; no new secret escrow |
| — | External custodian | — | **None appointed** |

## Declaration

This holdout **must not** be cited as a sealed, dual-control scientific holdout.
