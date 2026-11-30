# Verifying external interoperability evidence

## Hash conventions (do not conflate)

| Digest | Scope | Where |
|--------|-------|-------|
| `artifactHashes[file]` | **raw-file** SHA-256 of exact on-disk UTF-8 bytes | `manifest.json` |
| `contentSha256` / `hashMetadata.digests.canonicalContentSha256` | **canonical-json-excluding-digests** (stable-sorted JSON with digest fields stripped) | cross-provider report, execution attestation, integrity report, assurance summary |

Never compare a raw-file digest to `contentSha256`. Verifiers must **not** silently regenerate subject artifacts to make hashes pass.

## Manifest hash check (test-runner sibling)

```bash
npm run interop:external:verify -- docs/evidence/external/runs/latest-manifest.json
```

## Independent verifier (clean second environment)

```bash
# Generate evidence (artifacts under docs/evidence/external/artifacts/latest after a full run)
npm run interop:external

# Verify in a separate process — re-hashes, re-executes 12/7/3 cells, tamper fixtures, OQS re-probe
npm run interop:evidence:verify -- --dir docs/evidence/external/artifacts/latest --clean-env

# Consolidate AC-01…AC-11 with concrete verification records
npm run interop:assurance-summary -- --dir docs/evidence/external/artifacts/latest
```

See [`CLEAN-ENVIRONMENT.md`](./CLEAN-ENVIRONMENT.md).

Independent verifier covers:

1. Raw-file vs canonical content digests (explicit scopes)
2. Run-ID consistency / stale-substitution rejection
3. Re-execution of 12 positive + ≥7 negative + 3 core hybrid cells
4. Tamper + missing-artifact + stale-runId fixtures
5. Provider execution re-probe
6. Secret-pattern scans on every JSON/MD evidence artifact
7. Verifier provenance (distinct from test-runner)
8. Consolidated assurance summary (canonical assurance-boundary disclaimer — not third-party certification / not FIPS 140-3 proof)

Corrupted hashes must fail verification (`verifyRejectsCorruptedManifest` / tamper fixtures).
