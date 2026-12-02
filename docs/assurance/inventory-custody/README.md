# Inventory Custody (INV-CUST)

## Review context (locked)

| Field | Value |
|---|---|
| Status | Store IR **`PASS_WITH_LIMITATIONS`** — tip disposition [`independent-review.md`](./independent-review.md) |
| Implementation | `6a09229` (HMAC custody receipts) / docs SHA pin `c25e660` |
| IR reviewed tip | `1c4012e6296fad99dc9568f6850b989e98015e0d` |
| Evidence | JSON-only DIGFORGE / REPOINT-DIG bypasses independently verified closed |
| Retained limitations | L-INV-CUST-IR-01…05 (same-privilege mint; key distribution; passive-origin non-crypto; NAT/LB PARTIAL; rematch ≠ custody) |
| Assurance boundary | TB-REV-02-R2 remains closed (not reopened by this track) |
| Tip honesty land | **NOT APPROVED** (docs sync only; does not self-approve the IR) |
| Review pack | `docs/assurance/inventory-custody/` |

Separate assurance track for Medium DIGFORGE / REPOINT-DIG residuals (inventory digest and path custody).

**Not** a reopen of TB-REV-02-R2 (observation-kind integrity bypass), which remains closed under Round-3 independent review.

**Not** unqualified PASS, production readiness, CRI-00 owner invention, A1 / hybrid / agility **complete**, or enterprise custody.

| Document | Role |
|---|---|
| [independent-review.md](./independent-review.md) | Tip-facing IR disposition (`PASS_WITH_LIMITATIONS`) |
| [inv-cust-remediation-report.md](./inv-cust-remediation-report.md) | Implementation remediation + historical handoff (post-IR status updated) |
