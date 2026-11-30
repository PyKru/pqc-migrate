# Historical RSA envelope data

These JSON files contain **RSA-OAEP wrapped DEKs + AES-GCM ciphertext** produced by
`sealLegacyRsaDemo` for assessment drills. **Private keys are not stored here.**

Discovery should classify them as `rsa-envelope` / high HNDL. Migration restore
requires an operator-held keyring — see `migration/execution` and recovery tests.
