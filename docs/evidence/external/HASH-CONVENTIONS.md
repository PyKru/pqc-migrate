# Evidence hash conventions

**Algorithm:** SHA-256 (hex, lowercase)

## Scopes (never conflate)

| Name | Scope id | Definition | Used by |
|------|----------|------------|---------|
| Raw-file digest | `raw-file` | SHA-256 over the exact UTF-8 bytes of the written file | `manifest.artifactHashes` |
| Canonical content digest | `canonical-json-excluding-digests` | SHA-256 over stable-sorted JSON with `contentSha256`, `hashMetadata`, and other digest fields stripped | Report `contentSha256` / `hashMetadata.digests.canonicalContentSha256` |

## Metadata

Every structured report carries:

```json
{
  "contentSha256": "<canonical digest>",
  "hashMetadata": {
    "algorithm": "SHA-256",
    "digests": { "canonicalContentSha256": "<same>" },
    "scopes": {
      "rawFile": "raw-file",
      "canonicalContent": "canonical-json-excluding-digests"
    }
  }
}
```

Manifests declare:

```json
{
  "hashConventions": {
    "algorithm": "SHA-256",
    "manifestArtifactHashesScope": "raw-file",
    "reportContentSha256Scope": "canonical-json-excluding-digests"
  }
}
```

## Verifier rules

1. Compare raw-file digests only to on-disk bytes.
2. Compare `contentSha256` only via canonical re-hash of the parsed object.
3. Reject mismatched `runId` across artifacts (stale substitution).
4. **Never** silently regenerate or rewrite subject artifacts to make hashes pass.
