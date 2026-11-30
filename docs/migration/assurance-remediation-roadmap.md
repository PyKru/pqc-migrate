# Assurance remediation roadmap

Prioritized from the independent adversarial review at `c0cf57b` (package `0.1.0`).  
**Constraint for this review assignment:** findings documented only — production code not changed here.

| Priority | Finding | Severity | Remediation | Dependencies | Regression criteria | Complexity | Sequence |
|----------|---------|----------|-------------|--------------|---------------------|------------|----------|
| **P0** | ADV-001 runId traversal | High | Sanitize `runId` (UUID/`[A-Za-z0-9_-]+` only); `resolve` + prefix-check under assurance root | None | `../` rejected; store stays under root | **Low** | 1 |
| **P0** | ADV-002 / ADV-003 unsigned self-consistent evidence | High | Choose one product posture: **(A)** authenticity mode requiring `expectedContentSha256` (and/or policy fingerprint pin) by default for “verify”; **(B)** signed evidence receipts; **(C)** document FS-writer-trusted model and rename claims away from “authenticity” without pins. Prefer **A+C** short-term; re-check `enforceNegotiation` on verify for weaker `negotiatedAlgorithm` | Product decision on threat model | Forged store without pin fails authenticity mode; policy→RSA rewrite rejected | **Medium** | 2 |
| **P1** | ADV-004 `skipLock` | Medium | Un-export / test-only gate | Public API hygiene | Production import path cannot pass `skipLock` | **Low** | 3 |
| **P1** | ADV-005 PID lock forge | Medium | Document cooperative lock model; optional `flock` | Platform | Same-UID forge documented; consider exclusive fd lock | **Medium** | 4 |
| **P1** | ADV-006 multi-file TX | Medium | Journal / completion marker file written last; document crash between checkpoint and evidence | Durability design | Evidence never claims complete without matching checkpoint hash set | **Medium–High** | 5 |
| **P2** | ADV-007 secrets at rest | Medium | Optional `sealKeyring` for `private/`; doc FS trust | Existing seal APIs | Unsealed private only with explicit opt-in | **Medium** | 6 |
| **P2** | ADV-008 verify TOCTOU | Low | Optional shared lock for verify; or snapshot files then hash | Locking | Documented concurrent verify semantics | **Low** | 7 |
| **P3** | ADV-009–012 | Low/Info | Docs only (PID reuse, symlink, independence wording, hybrid retention) | Docs | Threat model + assurance doc updated | **Low** | 8 |

## Recommended sequence

1. **Ship ADV-001 fix immediately** — clear defect, low risk.  
2. **Decide authenticity posture** (pins required vs FS-trusted) and align `verifyAssuranceStore` + docs.  
3. **Harden API** (`skipLock`) and locking docs.  
4. **Durability journal** if multi-file lag is unacceptable for pilot customers.  
5. **Competitive benchmark v4** after P0 items — measure differentiation with honest residual-risk language.

## Regression suite additions (proposed; not implemented in this review)

- Path traversal negative test for `createAssuranceRunDir`.  
- Authenticity-mode forgery rejection without pin.  
- Live policy/negotiation re-check on verify.  
- Lock forge / `skipLock` documentation tests.

## Out of scope for remediation

- Third-party certification.  
- Distributed locking / multi-node consensus.  
- Hardware power-loss simulation beyond process crash + fsync/rename on local ext4.
