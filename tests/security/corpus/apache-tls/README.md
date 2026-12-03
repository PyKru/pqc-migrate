# Apache TLS adversarial corpus

Inputs that must produce honest partial/refuse behavior for `apache-tls`:

- `shell-include.conf` — env-style Include → `INCLUDE_REFUSED`
- Private-key PEM bodies are assembled at runtime in tests (never committed contiguous armor).
