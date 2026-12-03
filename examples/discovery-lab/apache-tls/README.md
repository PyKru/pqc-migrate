# Discovery lab — Apache/httpd TLS configs

Synthetic Apache/`httpd` SSL configs for the `apache-tls` collector
(CRI-DISCOVERY-APACHE-TLS-01 / K3-04).

- Path refs only — no private-key PEM bodies in positive fixtures.
- Includes demonstrate bounded `Include` / `IncludeOptional` resolution.
- Adversarial refuse cases live under `tests/security/corpus/apache-tls/`.
