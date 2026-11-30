# Enterprise deployment

See also [`pilot-readiness.md`](./pilot-readiness.md) and [`install.md`](../getting-started/install.md) for the v0.1.0 pilot pack (Docker/K8s validation, install smoke, recovery).

## Recommended adoption path

1. Deploy discovery against a non-production mirror or read-only mounts.
2. Review risk reports with security + application owners.
3. Enable `hybrid-dual` for new writes in a pilot service.
4. Re-wrap long-lived datasets with explicit authorization and dual validation.
5. Expand pilots; keep RSA paths until consumers are inventory-clear.
6. Move to `pq-primary`, then `pq-only` only after interoperability sign-off.

## Operational controls

- Role-based approval for `migration execute`, key rotation, certificate changes
- Tamper-evident audit events (who/what/when/phase)
- Dry-run / simulate before every production batch
- Retain original ciphertext and keys until retention + validation complete

## Dashboard

The dashboard shows inventory, readiness, phase, and public key identifiers only. Private key material is never rendered.
