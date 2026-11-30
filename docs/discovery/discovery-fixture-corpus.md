# Discovery fixture corpus

| Field | Value |
|-------|-------|
| Corpus version | `v1` |
| Location | `tests/fixtures/discovery-accuracy/v1/` |
| Labels | `labels.json` |
| Labeling method | Hand-authored expected detection category / priority bounds |
| Languages | TypeScript, Python (minimal) |
| Algorithms exercised | RSA API call, ECDSA name-in-comment/string, JWT dependency |

## Fixtures

| ID | Intent |
|----|--------|
| comment-ecdsa-py | Comment-only must be COMMENT_MATCH, priority ≤10 |
| comment-rsa-ts | Optional comment createSign — must not be high priority |
| string-ecdsa | String literal → STRING_LITERAL_MATCH |
| active-rsa | createSign API → API_CALL_DETECTED |
| nested-jwt | Nested package.json dependency INFERRED |

## Metric reporting rules

Always report corpusVersion, fixtureCount, TP/FP/FN, precision, recall, and that results are synthetic.
