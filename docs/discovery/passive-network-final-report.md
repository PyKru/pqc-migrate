# Passive Network Cryptographic Discovery — Final Engineering Report

**Status:** `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`  
**Package:** `0.1.0`  
**Baseline commit (pre-change):** `46cdc7691adfc79f8a3c8a5004e9b3dc806b1eab`  
**SEM-01/SEM-02 remediation baseline:** `58ef8d8ad587f7d830a3a55665f6b8f576e8daad`  
**Environment:** Node.js v22.x

## 1–2. Baseline

| Suite | Passive discovery ship | After SEM remediation (implementation team) |
|-------|--------|-------|
| Discovery | 28/28 | includes SEM-REG + prior (`npm run test:discovery`) |
| Intelligence | 13/13 | **13/13** |
| Passive-network | 8/8 | **28/28** (8 prior + 20 SEM-REG) |
| Full suite | 284/284 | re-run after SEM patch |

SEM remediation details: [`passive-network-semantic-remediation.md`](./passive-network-semantic-remediation.md).  
Independent review historical verdict remains `READY_AFTER_REMEDIATION` until a new independent pass.

## 3. Architecture

Additive `passive-network` collector; reuses discovery observation/identity/classify/CBOM. Active `tls-endpoint` unchanged.

## 4–5. Providers / fields

Zeek ssl/conn/x509, Suricata EVE TLS, NetFlow negative + enriched, normalized import. See `passive-telemetry-source-support.md`.

## 6–8. Semantics / identity / provenance

Documented in protocol-semantics, asset-identity, observation-model docs. `PARSED_FROM_TELEMETRY` added.

## 9–11. Results / integration

Passive-only vendor appliance discovered; NetFlow non-claims verified; intelligence treats `PARSED_FROM_TELEMETRY` as strong inventory when other confirmation criteria hold.

## 12–14. Security / adversarial / performance

Local-only, bounds, malformed handling; matrix in `passive-adversarial-test-matrix.md`; performance limits documented (no enterprise claim).

## 15–16. Regression / demo

```bash
npm run test:passive-network
npm run test:discovery
npm run test:intelligence
npm test
npm run demo:passive-network
npm run demo:discovery
npm run demo:intelligence
```

## 17–19. Gaps / deferred / next

- Raw PCAP dissector deferred.
- QUIC deferred.
- Export redaction UI deferred.
- Next: larger labeled corpora, optional Zeek TSV production samples, incremental streaming checkpoints.
