# Passive network discovery demo (SYNTHETIC)

## Verdict highlights
- Correlated TLS observations: **7**
- Flow-only non-crypto records (incl. NetFlow): **6**
- Passive-only endpoints absent from active allowlist: `pq-hybrid.acme-lab.example:443`, `vendor-appliance.acme-lab.example:8443`, `10.0.2.22:443`, `partial.acme-lab.example:443`, `suricata-seen.acme-lab.example:443`
- NetFlow records without TLS claim: **2**

## Coverage limitations
- SYNTHETIC fixtures only — not organizational telemetry.
- No outbound network connections were made.
- Passive visibility ≠ complete estate inventory.
- Ordinary NetFlow/IPFIX does not establish TLS negotiation.
- TLS 1.3 cipher suites do not identify key-exchange groups.
- QUIC/HTTP3 not covered by these TCP-oriented fixtures.
- No observed traffic does not mean no cryptographic asset exists.