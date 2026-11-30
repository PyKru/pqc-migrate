# Intelligence threat model

## Assets

- Integrity of research provenance and assessment history
- Confidentiality of organizational inventory (local-first; never sent to research providers)
- Correctness of exposure conclusions (false confirmed exposure is high-impact)

## Adversaries / failure modes

| Threat | Mitigation |
|--------|------------|
| SSRF via research URL | Registry allowlist; remote fetch disabled; explicit reject helper |
| Path traversal in fixtures | Resolve + `isPathInside` checks |
| Oversized / malicious docs | Size limit; JSON parse failures isolated |
| News as “proof” | Publication type gates claim extraction |
| Silent overwrite of history | Reassessment preserves prior assessments |
| Confidence laundering into risk | Separate fields and recommend logic |
| Inventory exfiltration | No outbound inventory transmission in v1 |

## Trust boundaries

Source authenticity ≠ research validity ≠ claim confidence ≠ algorithm applicability ≠ inventory evidence ≠ exposure confidence ≠ organizational risk.
