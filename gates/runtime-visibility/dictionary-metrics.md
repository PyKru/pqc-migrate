# Runtime TLS dictionary / algorithm mapping (L-RT-03)

**Product:** `runtime-visibility` `0.1.0-alpha`  
**Task:** `L-RT-TLS-DICT`  
**Status:** Hardened under existing authorized scope — **not** a gate promotion; **not** self-approved.

## What this is

- Expanded OpenSSL/Node cipher dictionary (`CIPHER_DICTIONARY` / `DEFAULT_CIPHERS`) with coarse algorithm mapping (KEX class, bulk cipher, AEAD/MAC).
- Budgeted ALPN/SNI matrix expansion (`DEFAULT_ALPN_CANDIDATES` includes `h2`, `http/1.1`, `h3`, `acme-tls/1`, `dot`).
- Assessment field `dictionaryMetrics` for measurable family coverage.

## Honesty invariants

1. TLS 1.3 AEAD suite names map to `tls13-aead-no-kex` — **never** invent selected named groups from cipher strings.
2. Hybrid-looking dictionary entries are **name heuristics for reject/detect metrics**, not PQ capability claims.
3. `connectionBudget.used ≤ maxConnections` remains mandatory (L-RT-04).
4. This work does **not** alter discovery ADV-DISC-004/007 negotiated-semantics or confidence calibrators.
5. Product version stays `0.1.0-alpha` until GATE promotion rules (non-Linux backend or accepted-risk + remaining criteria) are met.

## Commands

```bash
npm run test:gate:runtime
npx vitest run tests/unit/tls-cipher-dictionary.test.ts
```
