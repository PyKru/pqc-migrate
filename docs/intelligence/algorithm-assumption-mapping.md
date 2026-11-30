# Algorithm and assumption mapping

Mapping uses the knowledge registry — not name equality alone.

1. Resolve aliases (`Kyber` → ML-KEM, `Dilithium` → ML-DSA, …).
2. Attach assumption IDs from the primitive record.
3. Resolve parameter sets independently.
4. Record relationship strength + rationale per finding relationship.
5. Refuse family-wide extrapolation when only one parameter set is named.

Hybrid constructions may link multiple assumptions (e.g. MLWE + ECDLP).

If expert interpretation is required, leave conditions `unknown` and let exposure assessment emit `REQUIRES_EXPERT_REVIEW`.
