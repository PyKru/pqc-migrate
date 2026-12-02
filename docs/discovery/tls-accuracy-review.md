# TLS discovery accuracy review

**Code:** `discovery/collectors/tls-endpoint.ts` → `infrastructure/tls/endpoint.ts` (`assessTlsEndpoint`)  
**Finding IDs:** ADV-DISC-004 (+ scope positives)

## Collection path (actual)

1. `buildDiscoveryScope` requires `authorizeTls: true` when any TLS target present — **verified** (unauthorized throws `DiscoveryScopeError` before collect).
2. Collector loops allowlisted `{host,port}` only — no default scan.
3. Calls `assessTlsEndpoint` with connection budget / timeout.
4. Emits **one** `tls-endpoint` asset per target (ADV-DISC-004 residual hardening):
   - `negotiatedCipher` / `protocolVersion` ← default negotiation (DIRECTLY_OBSERVED)
   - `negotiatedKeyExchange` ← ephemeral stack info when present, else TLS 1.2 cipher-name inference; **not** invented for TLS 1.3 AEAD suites
   - `certificatePublicKeyAlgorithm` ← peer certificate public-key (independent)
   - `algorithm` / `metadata.algorithmMeaning` ← negotiated KEX when known, else cert PK with meaning `certificate-public-key`
   - `metadata.probeAcceptedCiphers` ← budgeted client-chosen successes (**not** advertisements)
   - optional `signatureAlgorithm` via openssl DER text when peer cert raw is available
5. Entire asset marked `DIRECTLY_OBSERVED` with ordinal confidence band `direct-tls-handshake` (ADV-DISC-007).

`describeCert` records subject/issuer/validTo/publicKeyAlgorithm/fingerprint when DER parse succeeds. Chain trust evaluation remains out of scope.

## Property table

| Property | Source | Observation kind (claimed) | Actual meaning | Confidence | Verified? |
|----------|--------|---------------------------|----------------|------------|-----------|
| Endpoint host:port | Scope allowlist | DIRECTLY_OBSERVED | Authorized target | High | Yes |
| Default negotiated protocol | Node TLS socket after handshake | DIRECTLY_OBSERVED | Negotiated for default probe | High | Yes |
| Default negotiated cipher | Same | `negotiatedCipher` first-class | Negotiated for default probe | High | Yes |
| `ciphersAccepted` / probeAccepted | Multiple probe handshakes under budget | Metadata flagged `probeAcceptedAreNotAdvertisements=true` | Suites successfully negotiated under **client-chosen** probes — **not** full advertisement | Medium | Yes — over-read risk mitigated by explicit flag |
| `protocolsAccepted` | Protocol probe loop | Notes | Protocols that completed a probe handshake | Medium | Yes |
| Peer cert public key alg | X509Certificate / peer | `certificatePublicKeyAlgorithm` (independent) | Certificate property, **not** key exchange | High for cert PK | Yes (separated) |
| Peer trust (`authorizedPeer`) | `rejectUnauthorized:false` inventory probe | Notes | Expect untrusted lab certs; not trust policy | High | Yes |
| Signature algorithm | openssl DER text when raw available | `signatureAlgorithm` optional | Fail-closed omit when openssl unavailable | Medium | Partial |
| Key exchange / group (TLS1.3) | Node does not expose selected group | left unknown; meaning falls back to cert PK | Incomplete by platform limit | Low | Residual accepted |
| Advertised vs negotiated | — | Offers still unknown on active probe | Engine does **not** claim advertisement inventory from probes | — | Residual (honest unknown) |

## Adversarial notes

- RSA certificate + ECDHE-RSA suite observed in metadata while asset.algorithm=`RSA-2048` — easy to misread as “RSA key exchange.”
- TLS 1.2 and 1.3 both appear in `protocols=` notes when both probes succeed — correct as probe results, not as simultaneous negotiation.
- Timeout race exists (`Promise.race` + endpoint internal timeout).
- Hostname allowlist is exact string; DNS multi-A / alias bypass not specially handled (Node connects to resolved address for given host string).

## Authorization verdict

Unauthorized TLS blocked at scope construction — **pass**.

## Area verdict

**Residual hardening landed** for first-class negotiated cipher/KEX vs certificate PK. Remaining gaps: TLS 1.3 selected group unavailable from Node; no advertisement matrix from active probes; signature optional/openssl-dependent; **not** production accuracy.
