# Discovery lab — Kubernetes TLS Secrets (filesystem)

Synthetic `kubernetes.io/tls` Secret YAML for the Model B `kubernetes-tls` collector.

- **Not** a live cluster API inventory (ADV-DISC-009 deferred).
- Collector decodes **tls.crt** public material only; **tls.key** is refused.
- Observation honesty: `PARSED_FROM_CONFIGURATION`.
