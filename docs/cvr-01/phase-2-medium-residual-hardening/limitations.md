# Limitations

- Privileged same-UID concurrent writer during a single file read remains a residual TOCTOU class.
- `getCase` remains metadata-only by design; callers must use `inspectCaseEvidenceAuthority` for evidence trust decisions.
- No human IdP — attestation stays claimed/unauthenticated.
- Full multi-process race harness and power-loss recovery not executed.
- Phase 3 unauthorized.
