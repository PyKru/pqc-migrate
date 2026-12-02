# PQC correctness fixtures (locked KATs)

Locked known-answer / interop cells for Track 1 (`gates/pqc-correctness`).

| File | Role |
|------|------|
| `MANIFEST.json` | Floors + honesty invariants |
| `hybrid-combiner.kat.json` | Locked HKDF hybrid combiner expected shared secrets |
| `ml-kem-deterministic.kat.json` | Deterministic ML-KEM-512/768/1024 seed KATs (noble) |
| `ml-dsa-deterministic.kat.json` | Deterministic ML-DSA-44/65/87 KATs (`extraEntropy=false`) |
| `cross-provider-cells.json` | Expected noble↔HSM / OpenSSL / external-interop cells |

**Honesty:** Self-tests/KATs ≠ FIPS 140-3 validation. OpenSSL OQS execution remains opt-in (`PQC_OPENSSL_PQ_EXEC=1`). Sealed-HSM cells use the same noble ML-KEM lineage (not an independent CAVP module).

Regenerate (only when intentionally refreshing locked digests):

```bash
npm run kats:generate-fixtures
```
