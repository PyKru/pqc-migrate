# Historical RSA ciphertext & recovery playbook

**Wave 3** of [`skills/rsa-urgency-readiness/SKILL.md`](../../skills/rsa-urgency-readiness/SKILL.md).  
Package version: **0.1.0**. This document does **not** claim RSA-2048 is classically broken today.

## Honesty first

Urgency rewrap reduces **future** exposure while private keys still work. It does **not**:

- Un-leak past harvests (HNDL copies already taken)
- Decrypt historical RSA-OAEP ciphertext with ML-KEM alone
- Auto-delete or auto-rotate production keys or certificates

## Classification (`classifyRsaUsage`)

| Class | Typical purpose | What to do |
|-------|-----------------|------------|
| `key-transport-envelope` | key-transport, backup/DB wrap | Rewrap DEK under hybrid/PQ while private key works; retain original |
| `direct-data-encryption` | raw RSA data | Authorized decrypt-once + re-encrypt; retain original |
| `digital-signature` | signatures, API auth, code-signing | Dual-sign (ML-DSA-65); not ML-KEM |
| `certificate-authentication` | certs, TLS, CA | PKI sequencing only — never auto-replace production certs |

## Break glass while keys still work

1. Inventory RSA private-key custody (no secret extraction into reports).  
2. Prioritize long-retention backups / DB wraps / archives.  
3. Run restore drills after rewrap; retain legacy blobs until validation passes.  
4. Assume recorded ciphertext may already be lost if keys leaked or HNDL copies exist.

Machine-readable checklist and classified findings ship in assessment reports (`historicalPlaybook` appendix) and `plan` output.

## Recovery wiring

- `createMigrationCheckpoint` / `restoreFromCheckpoint` — keep legacy blobs  
- Mutating paths require `--authorize YES`  
- SoftHSM classical RSA is a **fixture**, not hardware-validated custody (see [`LIMITATIONS.md`](../../LIMITATIONS.md) Track 3)

## Related

- Pure-PQ destination: ML-KEM-768 + ML-DSA-65 + AES-256-GCM ([`migration/planning/destination-profile.ts`](../../migration/planning/destination-profile.ts))  
- Threat model rumor-vs-evidence: [`threat-model.md`](../design/threat-model.md) §5.1  
