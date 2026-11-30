# Historical RSA data protection (v0.1.0)

## Classification first

`classifyRsaUsage` distinguishes:

- direct data encryption  
- key-transport envelope (RSA wraps DEK)  
- digital signatures  
- certificate authentication  

**ML-KEM cannot decrypt historical RSA ciphertext.**

## Envelope migration (primary path)

1. Preserve original legacy blob.  
2. Authorize (`--authorize YES` / `authorize: true`).  
3. Rewrap into hybrid envelope (RSA + ML-KEM wraps of DEK, AES-GCM payload).  
4. Write `MigrationCheckpoint` with `plaintextHash`.  
5. Validate round-trip; restore from legacy via `restoreFromCheckpoint`.  
6. Never auto-delete legacy keys/ciphertext.

Evidence: E2E lifecycle integration test + unit rollback tests.

## Direct RSA

Modeled as controlled decrypt-under-authorization then AEAD+hybrid re-encrypt while retaining the RSA blob (`migration/execution/direct-rsa.ts`).

## Rollback

Checkpoints retain `legacyBlob` + optional `hybridEnvelope`. Restore prefers legacy RSA path and verifies hash.
