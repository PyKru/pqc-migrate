# Certification readiness (honest scope)

PQC Migrate **v0.1.0 is not a production-certified security product** and does **not** claim FIPS 140-3, Common Criteria, FedRAMP, or SOC 2 certification.

> This package provides locally reproducible cryptographic interoperability and execution evidence. It is not third-party certification, independent organizational attestation, or proof of FIPS 140-3 validation.

Do **not** weaken that disclaimer to appear more enterprise-ready. See [`docs/evidence/external/ASSURANCE-BOUNDARY.md`](../evidence/external/ASSURANCE-BOUNDARY.md).

This document records what *is* evidenced in-repo versus what operators must obtain externally.

## In-repository evidence (available now)

| Control | Evidence |
|---------|----------|
| Standardized algorithms only | `core/algorithm-registry`, `@noble/post-quantum`, Node/OpenSSL classical |
| Automated tests | `npm test` (unit, negative, contract locks) |
| Self-tests / KATs | `pqc-migrate selftest`, `kats` |
| Threat model | `docs/design/threat-model.md` |
| Security policy | `SECURITY.md` |
| Evidence pack + claim verifier | `docs/security/security-evidence.md`, `npm run evidence` |
| Non-exportable HSM/KMS handles | sealed software adapters + non-export asserts |
| Private-key leakage tests | security/negative suites; CI PEM secret scan |
| Local-first / no mandatory telemetry | Architecture stance + CLI report local generation |

## Explicitly out of scope until independently obtained

| Claim | Status |
|-------|--------|
| FIPS 140-3 validated cryptographic module | **Not claimed** — select a validated module/provider for regulated use |
| Independent penetration test attestation | Attach under `docs/evidence/external/` when available |
| Formal certification (CC, FedRAMP, …) | Operator / lab process outside this repository |
| Guaranteed quantum security from maturity levels | **Never** — maturity is operational readiness only |

## Operator path to regulated deployment

1. Keep discovery/migration **local-first** inside your boundary.  
2. Swap in a **validated** crypto provider via the provider interface when your policy requires it.  
3. Re-run `npm test`, `npm run evidence`, and your org’s SCA/pen-test.  
4. File external attestation under `docs/evidence/external/` — do not edit code to “claim” certification.

## Machine-checkable disclaimer

`core/security-assessment/verify-claims.ts` and the self-assessment scorecard must continue to report FIPS/product certification as **not claimed** / partial unless an external artifact exists.
