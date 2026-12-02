# Gate: Runtime discovery & TLS assessment

**Track:** 2  
**Product id:** `runtime-visibility`  
**Product version:** `0.1.0-alpha`  
**Release-blocking for platform:** **no** (independent product)  
**Command:** `npm run test:gate:runtime`

## Purpose

Improve visibility and accuracy of live crypto posture. This is a **substantial product** — not an incidental flag on discover.

## Exit criteria (alpha)

1. Deep filesystem discovery reports manifest and/or API-usage findings when fixtures present.  
2. Runtime `/proc` discovery refuses to run without `authorize: true`.  
3. TLS endpoint audit mode is `multi-connection-cipher-audit`.  
4. `connectionBudget.used ≤ maxConnections`.  
5. Assessment distinguishes configured (file) vs observed (endpoint) capabilities in notes/fields.  
6. Gate records product version `0.1.0-alpha` explicitly (no silent “complete”).  
7. Cipher dictionary ≥12 (current default ≥20 with algorithm mapping); endpoint reports `sniMatrix` + `alpnMatrix` under budget (L-RT-03).  
8. Endpoint assessment emits `dictionaryMetrics` (family coverage + `tls13AeadDoesNotEncodeKex: true`) — broader cipher dictionary metrics toward `0.2.0` readiness **without** claiming promotion.

## Promotion rules

| Version | Requires |
|---------|----------|
| `0.1.0-alpha` | Exit criteria above |
| `0.2.0` | Non-Linux runtime backend **or** documented accepted-risk; broader cipher dictionary metrics (partially landed as `dictionaryMetrics` — still needs OS/backend criterion) |
| `1.0.0` | Org soak tests + threat-model review for runtime inspect |

## Limitations owned

`L-RT-01` … `L-RT-04`  
Depth residual (scoped, not measured): `L-DEPTH-03` (`L-DEPTH-ORG-SOAK`) — org soak **`NOT_MEASURED`** / **`EXTERNAL`**. Dictionary metrics alone never promote to `1.0.0`. See `docs/limitations-depth/`.

## Status

**alpha / partial** — dictionary/ALPN-SNI mapping hardened under connection budget; product version remains `0.1.0-alpha` (not promoted).
