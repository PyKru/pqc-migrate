# Passive network — cryptographic observation semantics

Package `0.1.0`. These properties are **independent dimensions**. Related ≠ interchangeable.

## Property model

| Property | Meaning | Populated when |
|---|---|---|
| `offeredKeyExchangeGroups` / `advertisedKeyExchangeGroups` | Groups advertised in ClientHello | Telemetry carries supported/offered group lists |
| `selectedKeyExchangeGroup` | Group selected by the server | Explicit `curve` / `named_group` / `group`, or TLS 1.2 cipher-class inference only |
| `negotiatedKeyExchange` | Key-exchange mechanism established by handshake evidence | Selected group **and** handshake `established` |
| `certificatePublicKeyAlgorithm` | Certificate subject public-key algorithm | Certificate metadata fields |
| `signatureAlgorithm` | Algorithm used to **sign the certificate** | Certificate signature fields |
| `negotiatedSignatureScheme` | Handshake signature scheme (e.g. CertificateVerify) | `sigalg` / equivalent when present |
| `negotiatedCipher` | Selected TLS cipher suite | Cipher field present |
| `protocolVersion` / `tlsVersion` | Observed TLS version | Version field present |
| `handshakeCompleteness` | `established` \| `incomplete` \| `failed` \| `unknown` | Derived from telemetry |
| `cryptographicEvidenceStatus` (metadata JSON) | Per-property `observed` / `unknown` | Always on passive TLS assets |

### Legacy `algorithm` field

For passive TLS endpoints:

- When negotiated KEX is known → `algorithm` = negotiated KEX; `metadata.algorithmMeaning` = `negotiated-key-exchange`.
- When only certificate PK is known → `algorithm` = certificate PK; `metadata.algorithmMeaning` = `certificate-public-key`.
- Prefer explicit fields over `algorithm` for new consumers.

Active `tls-endpoint` probes still use `algorithm` as peer certificate public key (unchanged).

## Design rules

1. Certificate public-key algorithm never overwrites negotiated key exchange.
2. Certificate signature never overwrites negotiated signature scheme.
3. TLS 1.3 cipher suites never determine key-exchange group.
4. Offered groups never become selected or negotiated.
5. Missing evidence stays unknown.
6. Conflicting observations surface in `conflicts[]` (no silent scalar overwrite).
7. GREASE / unknown group ids are preserved as opaque tokens — no invented algorithm names.

## Zeek / Suricata fields that support conclusions

| Conclusion | Zeek | Suricata EVE |
|---|---|---|
| Selected group | `curve`, `named_group`, `group` | `tls.curve`, `tls.named_group`, `tls.group` |
| Offered groups | `client_supported_groups`, `supported_groups`, `client_groups`, `offered_groups`, … | Same keys under `tls` or event root |
| Certificate PK | `server_key_alg`, `certificate_key_alg` | `tls.certificate_key_alg` |
| Certificate signature | `server_sig_alg`, `certificate_sig_alg` | `tls.certificate_sig_alg` |
| Handshake signature scheme | `sigalg`, `signature_algorithm` | `tls.signature_algorithm`, `tls.sigalg` |
| Cipher / version | `cipher`, `version` | `tls.version`, `tls.cipher` / `cipher_suite` |

**Not** sufficient for selected group or negotiated KEX: JA3/JA4, SNI alone, NetFlow port 443, ClientHello offers alone, TLS 1.3 cipher alone.

## Classification & intelligence

- Quantum classification for TLS transport posture uses `negotiatedKeyExchange` when present.
- Vulnerability intelligence may set `FindingRelationship.inventoryProperty` to bind a finding to one dimension (`negotiatedKeyExchange`, `certificatePublicKeyAlgorithm`, `certificateSignatureAlgorithm`, …).
- Offered groups are excluded from default match tokens (capabilities ≠ active mechanisms).

## CBOM

CycloneDX properties (extension namespace `pqcmigrate:*`):

- `negotiatedKeyExchange`, `selectedKeyExchangeGroup`, `offeredKeyExchangeGroups`
- `certificatePublicKeyAlgorithm` / `publicKeyAlgorithm` (cert PK only)
- `certificateSignatureAlgorithm`, `negotiatedSignatureScheme`
- `negotiatedCipher`, `handshakeCompleteness`, `algorithmMeaning`

`cryptoProperties.algorithmProperties` reflect negotiated KEX when known.
