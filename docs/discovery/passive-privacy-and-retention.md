# Passive privacy and retention

Telemetry may contain internal IPs, SNI, and certificate subjects.

- Prefer minimal excerpts (`rawExcerpt` / evidence notes), not full log retention in inventory.
- Synthetic fixtures use only fictional `*.acme-lab.example` / `10.0.0.0/8` lab addresses.
- No transmission to third parties.
- Redaction/pseudonymization for exports is a documented future control; v1 keeps processing local and operator-controlled via `--out`.
