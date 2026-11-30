# Certificate intelligence review

**Code:** `discovery/collectors/certificates.ts` (Node `X509Certificate`)  
**Findings:** ADV-DISC-001, ADV-DISC-002

## Field interpretation matrix

| Field | Recorded? | Source | Semantics | Limitation |
|-------|-----------|--------|-----------|------------|
| Subject public-key algorithm | Yes → `algorithm` | `publicKey.asymmetricKeyType` | Subject PK | OK |
| Key size / curve | Partial | `modulusLength` / `namedCurve` | EC keySize often undefined | Incomplete |
| **Certificate signature algorithm** | **No** | — | — | **Critical gap** |
| Subject / issuer / serial | Yes | X509Certificate | Parsed | OK |
| Validity | Yes | validFrom/validTo | Parsed | OK |
| Fingerprint SHA-256 | Yes | hash(cert.raw) | Cert identity | OK |
| Public-key fingerprint | Yes | SHA-256(SPKI DER) | Key identity | OK |
| SAN | Partial | subjectAltName string split | Fragile | Weak |
| Key usage / EKU / basicConstraints | **No** | — | Roles hard-coded | Defect |
| Chain relationships | **No** | Leaf-only per file | No trust evaluation | Missing |
| Trust status | **No** | — | Must remain unknown | Correctly absent, undocumented as such |

## Public-key vs signature

**Fail.** Inventory stores only subject public-key algorithm. CBOM export incorrectly sets:

```ts
signatureAlgorithmRef: asset.algorithm  // public-key alg, not signature
```

(`discovery/cbom-bridge.ts`) — reproduced on lab RSA cert: `sigRef: "RSA"`.

Existing `infrastructure/certificates/inventory.ts` *does* separate `publicKeyAlgorithm` vs `signatureAlgorithm` (openssl text) — **not reused** by the new collector.

## Roles

Always `certificate-authentication` + `digital-signature` regardless of keyUsage → overclaim for encryption-only or CA certs.

## Chains / relationships

- No leaf↔intermediate linking.
- Multiple PEMs in one file: Node parser may take first / fail — not tested as multi-cert PEM.
- Same cert at multiple paths → same fingerprint → one asset (OK) but paths beyond first evidence may be incomplete in `sourceLocation` (single field).

## Malformed input

- Truncated/invalid PEM → null observation, run continues (**pass**).
- Oversized → `FILE_TOO_LARGE` (**pass**).
- Symlink files skipped (**pass**).
- Private key blocks: cert parser fails closed; SSH collector explicitly refuses PRIVATE KEY markers.

## Area verdict

**Parsing of subject PK is usable; certificate intelligence is not.** Signature/keyUsage/chain must be fixed before CBOM or migration priority based on certificates can be trusted.
