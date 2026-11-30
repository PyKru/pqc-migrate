# Passive discovery — evidence integrity & reproducibility

**Assurance property:** Artifact integrity is **independent** of cryptographic semantic correctness (SEM-01/SEM-02).  
A correct TLS interpretation does **not** imply the source artifact is still intact.

Package `0.1.0`. Addresses PASS-ADV-15.

## Model

| Concept | Role |
|---------|------|
| `sourceArtifactHash` | SHA-256 of full file bytes at ingestion |
| `sourceArtifactByteLength` | Byte length at ingestion |
| `PassiveArtifactManifest` | Deduped path → digest registry with record ids |
| `verifyPassiveArtifactManifest` / `verifyPassiveInventoryArtifacts` | Re-hash current files and classify outcomes |

### Integrity outcomes

| Status | Meaning |
|--------|---------|
| `INTACT` | Re-hash matches ingestion digest |
| `MISSING` | Path no longer exists |
| `MODIFIED` | Hash differs (same length when known) |
| `TRUNCATED` | Hash differs and current length &lt; ingested length |
| `SUBSTITUTED` | Hash differs and length differs (non-shrink) |
| `UNREADABLE` / `SYMLINK_REFUSED` | Cannot safely read for verification |
| `HASH_MISSING` / `PATH_MISSING` | Incomplete reference |

## Workflow

1. **Ingest** — adapters hash each telemetry file (`readBoundedText`); every event carries path + hash + byte length + record id.
2. **Manifest** — `ingestPassiveTelemetryRoots` builds `artifactManifest`.
3. **Inventory** — evidence `contentFingerprint` = artifact hash; `sourceReference` = path; metadata mirrors hash/length/record id.
4. **Verify** — re-hash paths from manifest or inventory; emit explicit statuses (never silent success on mismatch).
5. **Re-import** — unchanged artifact → same digest; modified artifact → new digest; prior manifest still fails verify.

## CLI

```bash
npm run pqc -- discovery passive import --input <dir> --out inv.json
# writes inv.json, inv.cbom.json, inv.artifact-manifest.json

npm run pqc -- discovery passive verify --manifest inv.artifact-manifest.json
npm run pqc -- discovery passive verify --inventory inv.json
```

Exit code `4` when any check is not `INTACT`.

## Limitations

- Integrity covers **local file** artifacts under import roots (O_NOFOLLOW). It is not a remote attestation protocol.
- Manifests are advisory records; store them with inventory exports for later verify.
- Semantic SEM verdicts do not subsume integrity verification.

## Related

- Historical FAIL: PASS-ADV-15 in independent review matrix  
- Semantics (separate): [`passive-network-cryptographic-semantics.md`](./passive-network-cryptographic-semantics.md)
