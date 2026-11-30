# Passive network — SEM-01 / SEM-02 remediation

**Status:** `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`  
**Package:** `0.1.0`  
**Implementation baseline (pre-fix):** `58ef8d8ad587f7d830a3a55665f6b8f576e8daad`  
**Remediation commit (ready for independent re-verification):** `26279adf0b460a16c1f5a69fbc2aaa6170183d91`  
**Independent review (historical):** `READY_AFTER_REMEDIATION` at review commit `482f113` — findings preserved; this document does **not** claim independent re-verification.

## Root causes

### SEM-02 (High) — Certificate PK overwrote negotiated KEX

In `to-observations.ts`, inventory `algorithm` was assigned as:

```text
certificatePublicKeyAlgorithm || kex.algorithm || …
```

Hybrid negotiated KEX with an RSA certificate therefore surfaced as `algorithm=rsaEncryption`, and quantum classification followed RSA.

### SEM-01 (High) — Offered groups not modeled

Zeek/Suricata adapters left `advertisedKeyExchangeGroups` on a dead code path (always `undefined`). ClientHello offers were invisible; `PASS-ADV-05` could only PARTIAL.

## Affected components

| Layer | Change |
|---|---|
| `PassiveTlsFields` | Offered groups populated; provenance kinds |
| Zeek / Suricata adapters | `extractOfferedGroupsFromRecord`; handshake incomplete when no cipher |
| `CryptographicAsset` | Explicit `negotiatedKeyExchange`, `selectedKeyExchangeGroup`, `offeredKeyExchangeGroups`, `certificatePublicKeyAlgorithm`, `negotiatedSignatureScheme`, `handshakeCompleteness` |
| `to-observations.ts` | KEX ≻ cert PK for posture; cert PK always separate |
| `classify.ts` | Prefer `negotiatedKeyExchange` for quantum posture |
| `identity.ts` | Conflict keys + fill keys for new fields; merge offers |
| `cbom-bridge.ts` | Separate CBOM properties; cert PK ≠ KEX |
| `intelligence/match.ts` | `inventoryProperty` scoping; offers excluded from default tokens |
| `intelligence/knowledge/registry.ts` | Prefer longer primitive alias matches (hybrid vs X25519) |

## Before / after

**Hybrid KEX + RSA cert**

| | Before | After |
|---|---|---|
| `algorithm` | `rsaEncryption` | `X25519+ML-KEM` |
| Cert PK | collapsed into `algorithm` | `certificatePublicKeyAlgorithm=rsaEncryption` |
| Quantum class | followed RSA | follows hybrid KEX |

**Offer hybrid / select classical**

| | Before | After |
|---|---|---|
| Offers | invisible | `offeredKeyExchangeGroups` populated |
| Selected | classical (OK) | classical (unchanged) |
| Negotiated PQC claim | none (OK) | none (OK) + offers visible |

## Regression coverage

`tests/unit/discovery-engine/passive-network/sem-reg-cryptographic-semantics.test.ts` — SEM-REG-01..20.

## Residual limitations

- Post-import artifact re-hash (PASS-ADV-15) is a **separate** assurance track — see [`passive-network-evidence-integrity.md`](./passive-network-evidence-integrity.md). SEM verification does not imply artifact integrity.
- Merge does not prefer newer timestamps over older when scalars conflict (records conflict; does not auto-pick newest) — SEM-REG-12 asserts no silent overwrite.
- Incomplete handshakes may still create TLS assets with unknown KEX (conservative; no fabricated negotiation).
- Active TLS probe semantics unchanged (`algorithm` = peer cert PK).

## Related docs

- [`passive-network-cryptographic-semantics.md`](./passive-network-cryptographic-semantics.md)
- [`passive-network-independent-review.md`](./passive-network-independent-review.md) (historical findings)
- [`passive-tls-protocol-semantics.md`](./passive-tls-protocol-semantics.md)
