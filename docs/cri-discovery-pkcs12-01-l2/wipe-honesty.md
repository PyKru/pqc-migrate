# PKCS#12 S6 wipe honesty (Phase B IR L3)

| Field | Value |
|---|---|
| Prior IR finding | Phase B **L3** — pkijs heap wipe residual |
| Status | **Documented accurately** (limitation retained; no unsupported zeroization claim) |

## Product actions (verified)

1. Empty-password MVP allocates a wipeable `Uint8Array` via `TextEncoder.encode("")` and **zero-fills** it in a `finally` block after each `parsePkcs12PublicCerts` attempt.  
2. Collector drops the raw container `Buffer` (`raw = Buffer.alloc(0)`) after parse returns.  
3. Key / shrouded-key / secret bags are **OID-classified** without decoding `bagValue` octets; those octets are never copied into observations, evidence notes, CBOM, failure messages, or logs.  
4. On-disk scratch for decrypted bags remains **forbidden** (budget table).

## Explicit non-claims

| Claim | Disposition |
|---|---|
| “All decrypted PKCS#12 state is wiped from process memory” | **Not claimed** |
| “`pkijs.PFX.parseInternalValues` outputs are zeroized” | **Not claimed** — library-internal structures are not scrubbed by product code |
| FIPS / secure-enclave / anti-forensics memory guarantees | **Out of scope** |

## Threat-boundary reading

Refuse-first bag doctrine + adversarial non-emission canaries bound the **inventory output** surface. Residual decrypted state that may remain inside the pinned `pkijs@4.0.1` object graph after unlock is a **process-local library heap residual**, accepted under Phase B IR L3 so long as key bag octets never appear on observation/CBOM/diagnostic surfaces.

Operators must not treat PKCS#12 discovery success as evidence of cryptographic memory zeroization.
