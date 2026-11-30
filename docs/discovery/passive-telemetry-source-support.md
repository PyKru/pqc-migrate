# Passive telemetry source support

| Provider | Status | Crypto evidence |
|----------|--------|-----------------|
| Zeek `ssl` JSONL/TSV | **Implemented** | Version, cipher, SNI, curve/group when present, cert fingerprints |
| Zeek `conn` | **Implemented** | Connection context only — **not** TLS crypto |
| Zeek `x509` | **Implemented** | Cert metadata without handshake ≠ TLS negotiation |
| Suricata EVE TLS | **Implemented** | Version/cipher/SNI/cert when present |
| Suricata JA3/JA4 only | **Implemented** | Fingerprint ≠ negotiated crypto |
| NetFlow/IPFIX ordinary | **Implemented (negative)** | Never TLS |
| NetFlow enriched | **Implemented** | Only with explicit `tls_metadata_provenance` |
| Normalized JSON contract | **Implemented** | Provider-neutral import |
| Raw PCAP dissector | **Deferred** | Prefer external analyzers’ structured output |

## QUIC / HTTP/3

Not covered by current synthetic TCP fixtures. Do not assume TCP TLS collectors see QUIC crypto.
