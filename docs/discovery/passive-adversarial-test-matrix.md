# Passive adversarial test matrix

Executed via `npm run test:passive-network`.

| ID | Case | Expected |
|----|------|----------|
| PN-ZEEK-1 | TLS 1.2 + curve | Negotiated version/cipher/group |
| PN-ZEEK-2 | TLS 1.3 without group | Cipher kept; KEX unknown + limitation |
| PN-ZEEK-3 | Hybrid group | Selected group preserved |
| PN-ZEEK-4 | Multi-sensor same uid | Correlated; both sensors in evidence |
| PN-SUR-1 | EVE TLS | Crypto evidence |
| PN-SUR-2 | JA3 only | Not cryptographicEvidence |
| PN-NF-1 | TCP/443 flow | Not TLS |
| PN-NF-2 | UDP/443 flow | Not QUIC/TLS |
| PN-NF-3 | Enriched with provenance | TLS allowed |
| PN-INV-1 | Passive-only vendor appliance | Inventory asset `PARSED_FROM_TELEMETRY` |
| PN-ADV-1 | Malformed EVE | `MALFORMED_JSON` failure, no crash |
