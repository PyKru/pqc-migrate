# Verifying external interoperability evidence

```bash
npm run interop:external:verify -- docs/evidence/external/runs/<runId>/manifest.json
# or
npm run interop:external:verify -- docs/evidence/external/runs/latest-manifest.json
```

Checks performed:

1. Manifest parse + required fields  
2. SHA-256 of sibling artifacts matches `artifactHashes`  
3. Summary recount matches `results[]` (skipped ≠ passed)  
4. Detection≠execution invariant for OpenSSL OQS  
5. No private-key / shared-secret patterns in the manifest body  
6. Package version pin (`0.1.0` for this program)

Corrupted hashes must fail verification (`verifyRejectsCorruptedManifest` unit test).
