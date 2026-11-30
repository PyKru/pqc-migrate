# Independent re-verification — PASS-ADV-15 Evidence Integrity

**Review mode:** Adversarial verification of artifact integrity (separate from SEM).  
**Verdict:** `ADV15_INDEPENDENTLY_VERIFIED`  
**Reviewed tip (pre-doc commit):** implementation on branch `main` at integrity remediation  
**Package:** `0.1.0`

## Explicit separation from SEM

| Property | Status |
|----------|--------|
| SEM-01 / SEM-02 cryptographic semantics | `SEM_INDEPENDENTLY_VERIFIED` (prior pass) |
| Artifact integrity / re-hash (PASS-ADV-15) | **This document** — must not be inferred from SEM |

Semantic correctness of TLS fields does **not** prove source artifacts remain intact.

## Baseline reproduced

| Check | Result |
|-------|--------|
| Integrity unit tests | **7/7** in `artifact-integrity.test.ts` |
| `npm run test:passive-network` | **35/35** |
| `npm run test:discovery` | **55/55** |
| `npm test` | **311/311** |
| `npm run review:passive-network` → PASS-ADV-15 | **PASS** (mutation detected after ingest) |

## Challenges exercised

1. Hash + byte length recorded at ingestion  
2. Re-hash → `INTACT` when unchanged  
3. Content append/replace → `MODIFIED` / `SUBSTITUTED`  
4. Shrink → `TRUNCATED`  
5. Delete → `MISSING`  
6. Inventory-bound evidence fingerprint matches artifact hash; verify via inventory fails after tamper  
7. Re-import: stable digest when unchanged; new digest when changed; prior manifest still fails  

## Residual limitations

- Local-file integrity only (no remote chain of custody).  
- Manifests must be retained with exports for later verify.  
- Broader end-to-end Passive → Inventory → Intelligence → Exposure → Recommendation review remains a **future** milestone.

## Related

- [`passive-network-evidence-integrity.md`](./passive-network-evidence-integrity.md)  
- Historical finding PN-IND-EV-01 in [`passive-network-independent-review-summary.md`](./passive-network-independent-review-summary.md)
