# Cryptographic asset model

**Schema:** `DISCOVERY_SCHEMA_VERSION = 1.0.0` (`discovery/types.ts`)

## Observation kinds (mandatory)

| Kind | Meaning |
|------|---------|
| `DIRECTLY_OBSERVED` | Parsed bytes / live negotiation (e.g. X.509, TLS probe) |
| `PARSED_FROM_CONFIGURATION` | Config declared algorithms (SSH config, known_hosts) |
| `PARSED_FROM_SOURCE` | Static source patterns |
| `INFERRED` | Manifest dependency ⇒ possible capability |
| `UNKNOWN` | Could not classify observation quality |

Installed capability ≠ active runtime usage.

## Asset identity

`assetId = sha256(assetType|certFp|pubFp|endpoint|source|algorithm|roles|subject)[:32]`

Deduplication merges evidence and sources; prefers stronger observation kinds; takes max migration priority.

## Roles

Explicit cryptographic purpose: key-establishment, key-encapsulation, digital-signature, certificate-authentication, bulk-encryption, hashing, MAC, KDF, code/firmware signing, SSH auth, TLS, unknown.

RSA used for signatures is not scored like AES bulk encryption.
