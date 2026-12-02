# Discovery known limitations

| Limitation | Detail |
|------------|--------|
| Synthetic lab ≠ enterprise | `examples/discovery-lab` is labeled synthetic |
| Source patterns | Narrow JS/TS/Python/Go/Java heuristics — not universal SAST |
| Dependencies inferred | Manifest presence ≠ runtime use |
| SSH config ≠ session | Declared algorithms only |
| No cloud collectors | Load balancers / ACM / K8s not implemented |
| Precision/recall | Fixture corpus is small; no production accuracy claim |
| TLS advertise vs negotiate | Probe observes negotiated/accepted suites under budget — not full server capability matrix; probe-accepted flagged non-advertisement |
| TLS 1.3 KEX group | Node inventory probe does not expose selected named group; KEX may remain unknown while cert PK is recorded |
| Confidence bands | Ordinal honesty scores from evidence class — not calibrated probabilities or production accuracy |
| OpenSSL OQS | Not required for discovery engine |
| Independent attestation | Inventory JSON is local evidence, not third-party attestation |

Incomplete requirements for broader enterprise discovery are explicitly deferred to the roadmap.
