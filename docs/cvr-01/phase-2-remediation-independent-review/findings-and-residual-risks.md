# Findings and Residual Risks

## Original High findings F1–F4

Independently verified **closed** against `ea06838` under the tested threat model (see per-finding docs). Original exploits from `10017a9` probes are blocked on active service paths.

## New residual findings (not High reopen)

### R-IRRE-01 — Medium — Passive assessment retrieval after substitution

`getCase` after artifact substitution can still show `stale=false` until extract/assess/scope/integrity gate runs. Active authoritative operations fail closed.

**Remediation suggestion:** optional lazy revalidation on load/read APIs, or document that only gated APIs are authoritative (already largely true).

### R-IRRE-02 — Medium — Raw COMPLETED field / review-current helper gaps

- Privileged `store.save` can set `COMPLETED` without review record; `isExpertReviewCurrent` rejects.
- `isExpertReviewCurrent` does not re-hash artifact; must be paired with integrity checks.

### R-IRRE-03 — Medium / Informational — TOCTOU

Privileged concurrent writer during single integrity read not eliminated.

### R-IRRE-04 — Medium (documented limitation) — Unauthenticated reviewer attestation

No IdP; local attestation only. Not treated as cryptographic authentication.
