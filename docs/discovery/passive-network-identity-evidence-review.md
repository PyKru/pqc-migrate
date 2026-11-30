# Identity, correlation, and evidence review

## Correlation

- Prefer `connectionId` / Zeek `uid` / Suricata `flow_id`.
- Else 5-tuple + SNI + hour bucket — **not IP alone**.
- `PASS-ADV-08` PASS: two SNIs on one IP → two correlated observations.
- Multi-sensor same uid: sensors retained (`PASS-ADV-09` PASS).

## Conflicts

`PASS-ADV-10` PARTIAL: conflicting version/cipher from two sensors keep dual evidence rows and supporting-sensor notes, but inventory scalar (`protocolVersion`) is arbitrary primary (`eventId` sort) and `conflicts[]` stays empty for passive-only assets.

**Finding PN-IND-ID-01 (Medium):** Surface scalar conflicts on the asset when supporting sensors disagree.

## Deduplication / idempotency

Same artifact, separate runs → same `assetId` (`PASS-ADV-16` PASS) via deterministic `provisionalId`.

## Provenance retained

Provider, path, content hash, record id, parser/normalizer versions, limitations, sensor ids (when present).

**Missing:** post-import re-hash / mutation detection (`PASS-ADV-15` FAIL); timestamp-aware merge vs stale fill (`PASS-ADV-17` PARTIAL).

## Traceability question

“Why does inventory claim this mechanism?” — Answerable for cipher/version/source path; weaker for “why is algorithm RSA when KEX is hybrid/ECDHE?” because of SEM-02 field precedence.
