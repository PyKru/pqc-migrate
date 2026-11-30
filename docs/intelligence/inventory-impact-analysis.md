# Inventory impact analysis

Matches findings to discovery `CryptographicAsset` rows.

## Dimensions

Primitive, alias, parameter set, assumption, implementation/package, protocol, certificate public key vs signature algorithm, negotiated vs advertised TLS, environment.

## Evidence quality preserved

| Observation / category | Match behavior |
|------------------------|----------------|
| `DIRECTLY_OBSERVED` | Eligible for strong match |
| `PARSED_FROM_CONFIGURATION` | Eligible for strong match |
| `COMMENT_MATCH` / `STRING_LITERAL_MATCH` | Weak — cannot confirm |
| Dependency `capabilityOnly` / inferred import | Capability without usage |
| Advertised-only protocol | `MAY_AFFECT` only |

Environments are not merged: production vs staging vs test remain separate exposure records.

## Output

Each `InventoryMatch` includes finding/asset/observation IDs, rule, rationale, relationship strength, confidence, and unresolved questions.
