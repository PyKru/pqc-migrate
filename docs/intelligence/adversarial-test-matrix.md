# Adversarial test matrix

Covered by `tests/unit/intelligence/pipeline.test.ts` and synthetic fixtures.

| ID | Case | Expected |
|----|------|----------|
| ADV-ING-1 | Valid synthetic NIST-style / CVE-shaped / academic fixtures | Ingest with hash provenance |
| ADV-ING-2 | Secondary news | Skipped for claim extraction |
| ADV-ING-3 | Malformed JSON | Structured `MALFORMED_JSON` failure |
| ADV-ING-4 | Arbitrary URL / SSRF | Throw / deny |
| ADV-ING-5 | Duplicate content hash | Duplicate failure, no double ingest |
| ADV-MAP-1 | Alias Kyber/Dilithium | Resolve to ML-KEM/ML-DSA |
| ADV-MAP-2 | Parameter set mismatch | `NOT_APPLICABLE` |
| ADV-MATCH-1 | Comment match | Weak rule |
| ADV-MATCH-2 | Capability-only dependency | Capability rule |
| ADV-EXP-1 | UNASSESSED + strong inventory | `UNKNOWN` (not confirmed) |
| ADV-EXP-2 | Theoretical MLWE | Not `CONFIRMED_AFFECTED` |
| ADV-EXP-3 | RSA-2048 deprecation + direct TLS | May `CONFIRMED_AFFECTED` |
| ADV-REA-1 | Retraction | Prior history kept; state → not affected |
| ADV-REP-1 | Same inputs | Equivalent exposure states |

Remote redirect / live rate-limit tests are deferred until remote adapters are enabled.
