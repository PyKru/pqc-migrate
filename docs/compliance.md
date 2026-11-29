# Compliance notes

This framework is designed to **support** regulated deployments; it is not itself a certification.

Operators should map:

- Algorithm choices → NIST FIPS 203/204/205
- Module validation → FIPS 140-3 (when required) via validated providers/HSMs
- Protocol choices → relevant IETF specifications
- Data protection → regional privacy / sector rules (configurable policy, not hard-coded claims)

Document which providers, builds, and configurations were independently validated in your environment. Do not treat “we enabled ML-KEM” as a compliance attestation.
