# Independent reverification baseline

**Mode:** Review-only (no production code changes during this review)  
**Tip under review:** `79e3a1a8095168eac79970bd467fbfd27937e4bd`  
**Pre-remediation ancestor:** `00db7c7`  
**Package:** `0.1.0`  
**Node:** v22.23.4 · **npm:** 10.9.9

## Reproduction of implementer suites (not acceptance by themselves)

| Suite | Result |
|---|---|
| `test:e2e-exp-01` | 10/10 |
| `test:e2e-exp-02` | 5/5 |
| `test:e2e-exp-03` | 9/9 |
| `test:e2e-exposure-trust-boundary` | 1/1 |
| `test:passive-network` | 35/35 |
| SEM-REG + ADV-15 unit | 27/27 |
| `test:assurance:p0` | 7/7 |
| `test:assurance:p0-1` | 19/19 |
| `test:assurance:adversarial` | 18/18 |
| Full `npm test` | **336/336** |

**Acceptance rule applied:** 336/336 does **not** prove trust boundaries are secure. Independent adversarial probe required.

## Pre-remediation defect confirmation (source at `00db7c7`)

| Defect | Evidence at `00db7c7` |
|---|---|
| Integrity not on trust path | `intelligence/exposure.ts` lacked integrity gate / `artifactIntegrity` |
| Fingerprint service collapse | `discovery/identity.ts` used fingerprint-first for all types including `tls-endpoint` |
| Unbound migration | `migration/assurance/types.ts` lacked `subjectBinding` |

Independent probe: `scripts/e2e-trust-boundary-independent-reverification.ts`  
Results: `reverification-results.json`
