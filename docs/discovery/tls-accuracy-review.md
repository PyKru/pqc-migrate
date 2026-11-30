# TLS discovery accuracy review

**Code:** `discovery/collectors/tls-endpoint.ts` → `infrastructure/tls/endpoint.ts` (`assessTlsEndpoint`)  
**Finding IDs:** ADV-DISC-004 (+ scope positives)

## Collection path (actual)

1. `buildDiscoveryScope` requires `authorizeTls: true` when any TLS target present — **verified** (unauthorized throws `DiscoveryScopeError` before collect).
2. Collector loops allowlisted `{host,port}` only — no default scan.
3. Calls `assessTlsEndpoint` with connection budget / timeout.
4. Emits **one** `tls-endpoint` asset per target:
   - `algorithm` ← peer certificate **public-key** algorithm (`describeCert`)
   - `protocolVersion` ← `defaultNegotiation.protocol` (negotiated)
   - `metadata.ciphersAccepted` ← probe-accepted suites (budgeted negotiated successes)
   - notes mix negotiated facts and `result.inferred` strings
5. Entire asset marked `DIRECTLY_OBSERVED` with confidence `0.9`.

`describeCert` records subject/issuer/validTo/publicKeyAlgorithm only — **no** signature algorithm, chain, SAN, or fingerprint on the TLS asset.

## Property table

| Property | Source | Observation kind (claimed) | Actual meaning | Confidence | Verified? |
|----------|--------|---------------------------|----------------|------------|-----------|
| Endpoint host:port | Scope allowlist | DIRECTLY_OBSERVED | Authorized target | High | Yes |
| Default negotiated protocol | Node TLS socket after handshake | DIRECTLY_OBSERVED | Negotiated for default probe | High | Yes |
| Default negotiated cipher | Same | Buried in underlying result; **not** primary inventory field | Negotiated for default probe | High | Partial (not first-class on asset) |
| `ciphersAccepted` | Multiple probe handshakes under budget | Notes/metadata as if observed capability | Suites successfully negotiated under **client-chosen** probes — **not** full advertisement | Medium | Yes — over-read risk |
| `protocolsAccepted` | Protocol probe loop | Notes | Protocols that completed a probe handshake | Medium | Yes |
| Peer cert public key alg | X509Certificate / peer | Used as asset `algorithm` | Certificate property, **not** key exchange | High for cert PK; **mis-labeled as TLS algorithm** | Defect |
| Peer trust (`authorizedPeer`) | `rejectUnauthorized:false` inventory probe | Notes | Expect untrusted lab certs; not trust policy | High | Yes |
| Signature algorithm | — | — | **Unavailable** | — | Missing |
| Key exchange / group (TLS1.3) | Cipher name heuristics only | inferred notes | Incomplete | Low | Incomplete |
| Advertised vs negotiated | — | Collapsed | Engine does **not** maintain separate advertised capability inventory | — | Fail |

## Adversarial notes

- RSA certificate + ECDHE-RSA suite observed in metadata while asset.algorithm=`RSA-2048` — easy to misread as “RSA key exchange.”
- TLS 1.2 and 1.3 both appear in `protocols=` notes when both probes succeed — correct as probe results, not as simultaneous negotiation.
- Timeout race exists (`Promise.race` + endpoint internal timeout).
- Hostname allowlist is exact string; DNS multi-A / alias bypass not specially handled (Node connects to resolved address for given host string).

## Authorization verdict

Unauthorized TLS blocked at scope construction — **pass**.

## Area verdict

**Not accurate enough for migration decisions** until negotiated cipher/KEX, certificate PK, and certificate signature are separate first-class fields with explicit kinds.
