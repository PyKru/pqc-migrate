# SSH provenance vertical (CRI-COLLECT-02) — operator notes

Extends the CRI-COLLECT-01 **Option A** shared-provenance overlay onto the existing Model B `ssh` collector. **Not** a second inventory SoT.

## Run

```bash
npm run pqc -- discovery run --path ./examples/discovery-lab/ssh --collectors ssh
```

## Honesty

| Claim | Reality |
|---|---|
| `collectionSourceKind` | `filesystem_ssh` |
| Provenance `sourceKind` | `automated_harness` (never `filesystem_ssh`) |
| `trustClass` | `locally_reproducible` only |
| Observation kind | `PARSED_FROM_CONFIGURATION` (weaker than certificates `DIRECTLY_OBSERVED`) |
| Private keys | Never collected (`PRIVATE_KEY_REFUSED` / filename skips) |
| Provenance ≠ certification | `provenanceImpliesCertification` → false |
| Provenance ≠ CONFIRMED | INV-CUST receipts remain the exposure gate |
| `contentFingerprint` | Binds **raw source-file bytes** (same digest INV-CUST verifies); host-key material identity is `publicKeyFingerprint` |
| SoftHSM / HSM | Not involved — do not claim hardware |
| Passive-network | Unchanged by this slice |

## Related

- Certificates vertical: `docs/discovery/certificates-collect-01-operator.md`
- Engineering pack: `docs/cri-engineering-01/phase-3-collectors/`
