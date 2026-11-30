# Passive network cryptographic discovery — architecture

**Package:** `0.1.0` · **Collector:** `passive-network`  
**Baseline:** `main` at implementation (`46cdc76`+)  
**Principle:** Observe what telemetry negotiated; never invent TLS from port numbers.

## Relationship to active TLS

| Mode | Collector | Input | Observation kind |
|------|-----------|-------|------------------|
| Active | `tls-endpoint` | Allowlisted `host:port` + `authorizeTls` | `DIRECTLY_OBSERVED` |
| Passive | `passive-network` | Local Zeek / Suricata / NetFlow / normalized files | `PARSED_FROM_TELEMETRY` |

Passive **complements** active discovery. It does not replace authorization gates for live probes.

## Pipeline

```text
Local telemetry roots
  → provider adapters (zeek | suricata | netflow | normalized)
  → normalized events (cryptographicEvidence flag)
  → correlation (uid / tuple; multi-sensor provenance kept)
  → discovery observations (existing asset identity + classify)
  → inventory / CBOM / intelligence consumers
```

## Module layout

`discovery/collectors/passive-network/` — adapters, correlate, to-observations, bounds.

## Non-goals

Network scanner, PCAP TLS dissector, decryption, IDS replacement, complete visibility claims.
