# Claim Normalization (M3)

## Taxonomy distinctions

RSA key transport vs RSA signatures · ECDH vs ECDSA · FF-DH · classical/PQ KEMs · classical/PQ signatures · hashes · symmetric · KDFs · hybrids.

Algorithm ≠ protocol operation. TLS cipher-suite naming ≠ negotiated KEX.

## Parameter-set precision

ML-KEM-512 findings do not implicate ML-KEM-768/1024. Reduced-round ≠ full break. Theoretical ≠ practical. Implementation side-channel ≠ mathematical break.

## Outcome categories

`THEORETICAL_CRYPTOANALYSIS` · `ASYMPTOTIC_RESULT` · `REDUCED_ROUND_RESULT` · `EXPERIMENTAL_RESULT` · `PRACTICAL_ATTACK_DEMONSTRATED` · `IMPLEMENTATION_SIDE_CHANNEL` · `PROTOCOL_LEVEL_WEAKNESS` · `PARAMETER_SET_SPECIFIC_RESULT` · `SECURITY_ASSUMPTION_CHALLENGE` · `UNSUPPORTED_OR_UNCLEAR_CLAIM`

These describe the result — **not** a severity score.

## Status

`PHASE_2_M3_IMPLEMENTATION_COMPLETE`
