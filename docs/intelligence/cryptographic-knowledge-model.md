# Cryptographic knowledge model

Versioned as `KNOWLEDGE_BASE_VERSION` (e.g. `kb-2026.11.0`) in `intelligence/types.ts`.

## Primitives

ML-KEM, ML-DSA, SLH-DSA, RSA, ECDSA, ECDH, EdDSA, Hybrid KEM — each with aliases, standard references, quantum class, and linked assumptions/parameter sets.

## Assumptions

MLWE, LWE, MSIS, SIS, integer factorization, discrete log, ECDLP, hash preimage/collision.

Algorithm names are not treated as the security explanation; assumptions are first-class.

## Parameter sets

ML-KEM-{512,768,1024}, ML-DSA-{44,65,87}, SLH-DSA SHA2 variants, RSA-{2048,3072,4096}, P-256/P-384, Ed25519, X25519.

**An attack on one parameter set never automatically implicates sibling sets.**

## Relationship strengths

`DIRECTLY_AFFECTS` · `MAY_AFFECT` · `SHARES_ASSUMPTION` · `IMPLEMENTATION_SPECIFIC` · `PROTOCOL_DEPENDENCY` · `NOT_APPLICABLE` · `UNKNOWN`

Every relationship carries rationale and evidence references.
