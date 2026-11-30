# Cross-track interaction and historical assurance

## Cross-track (REV-X-01) — **PASS**

Synthetic scenario with:

- two TLS services sharing one certificate,
- verified intact artifact,
- CONFIRMED exposure under integrity,
- migration bound to that assessment/asset/finding,
- verification success for intended asset,
- verification failure for the sibling service asset.

The three controls **can** compose correctly on the happy path. This does not clear the High bypasses found in isolation.

## Historical tracks (separate verdicts — not merged)

| Track | Evidence on tip `79e3a1a` | Intact? |
|---|---|---|
| SEM-01 / SEM-02 | `sem-reg-cryptographic-semantics.test.ts` 20+ cases green (27 combined with ADV-15 file) | Yes (suite green) |
| PASS-ADV-15 | `artifact-integrity.test.ts` present and green | Yes (suite green) |
| P0 | `test:assurance:p0` 7/7 | Yes |
| P0.1 | `test:assurance:p0-1` 19/19 | Yes |
| Adversarial assurance | 18/18 | Yes |

These results establish **non-regression of prior suites**, not a combined certification with the new trust-boundary remediations.
