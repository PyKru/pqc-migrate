# Cryptographic classification

Implemented in `discovery/classify.ts` — **separate from collectors**.

## Quantum classifications

| Label | Meaning |
|-------|---------|
| `QUANTUM_VULNERABLE` | Classical public-key crypto in a security-relevant role |
| `QUANTUM_RESISTANT` | NIST PQC families (ML-KEM / ML-DSA / SLH-DSA) or PQC libraries |
| `QUANTUM_IMPACT_REDUCED_STRENGTH` | Symmetric (AES/ChaCha) — Grover impact; not primary PK migration |
| `NOT_APPLICABLE` | Hash/MAC primary use |
| `UNKNOWN` | Insufficient algorithm/role information |

## Migration priority (0–100)

Explainable adjustments:

- TLS / certificate authentication ↑  
- Small classical key sizes ↑  
- `INFERRED` or source-only observations ↓ (confirm runtime before cutover)

**Not** a compliance determination.
