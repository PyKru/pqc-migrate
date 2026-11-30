# Passive-network independent acceptance probe results

Commit: `482f113964c51b7158dff995f6a69e8b05138c4d`

PASS=16 PARTIAL=5 FAIL=1 NOT_COVERED=0

| ID | Result | Title |
|----|--------|-------|
| PASS-ADV-01 | **PASS** | TCP/443 NetFlow without TLS metadata |
| PASS-ADV-02 | **PASS** | JA3-only observation |
| PASS-ADV-03 | **PASS** | JA4-only observation |
| PASS-ADV-04 | **PASS** | TLS 1.3 cipher without key exchange |
| PASS-ADV-05 | **PASS** | ClientHello offers PQC, ServerHello selects classical |
| PASS-ADV-06 | **PARTIAL** | ClientHello without ServerHello / incomplete |
| PASS-ADV-07 | **PARTIAL** | TLS signature capabilities without negotiated signature |
| PASS-ADV-08 | **PASS** | Multiple services behind one IP (different SNI, no uid) |
| PASS-ADV-09 | **PASS** | Same connection from multiple sensors |
| PASS-ADV-10 | **PARTIAL** | Conflicting sensor metadata |
| PASS-ADV-11 | **PARTIAL** | Malformed Zeek record |
| PASS-ADV-12 | **PASS** | Malformed Suricata JSON |
| PASS-ADV-13 | **PASS** | Oversized telemetry record/file |
| PASS-ADV-14 | **PASS** | Symlink outside import root |
| PASS-ADV-15 | **FAIL** | Artifact modified after import |
| PASS-ADV-16 | **PASS** | Duplicate artifact imported twice (separate runs) |
| PASS-ADV-17 | **PARTIAL** | Stale passive observation vs newer evidence |
| PASS-ADV-18 | **PASS** | Passive-only vendor appliance |
| PASS-ADV-19 | **PASS** | PQC parameter-set mismatch in intelligence |
| PASS-ADV-20 | **PASS** | Unknown TLS extension or group (GREASE-like) |
| PASS-REV-ALG-01 | **PASS** | Hybrid KEX with classical cert PK — algorithm field precedence |
| PASS-REV-NETFLOW-ENRICH | **PASS** | hasExplicitTlsEnrichment gate |

## Details
### PASS-ADV-01 — PASS
- Expected: No TLS cryptographic asset / cryptographicEvidence=false
- Actual: cryptoEvents=0; flowOnly=1
- Evidence: adapters/netflow.ts hasExplicitTlsEnrichment + cryptographicEvidence flag

### PASS-ADV-02 — PASS
- Expected: cryptographicEvidence=false
- Actual: ja3.crypto=false
- Evidence: adapters/suricata.ts onlyFingerprint path

### PASS-ADV-03 — PASS
- Expected: cryptographicEvidence=false
- Actual: ja4.crypto=false
- Evidence: adapters/suricata.ts onlyFingerprint path

### PASS-ADV-04 — PASS
- Expected: selectedKeyExchangeGroup undefined; limitation noted
- Actual: kex=undefined; lim=TLS 1.3 cipher suite does not identify key-exchange group; group left unknown.
- Evidence: zeek.ts TLS1.3 branch + isTls13Version

### PASS-ADV-05 — PASS
- Expected: Record offer separately; selected classical; no negotiated PQC claim; offers visible
- Actual: selected=x25519; advertised=["x25519","X25519MLKEM768"]; hasOfferField=true
- Evidence: zeek.ts leaves advertisedKeyExchangeGroups always undefined (dead assignment); offers not modeled. Selected curve x25519 alone is OK if present, but offer visibility fails.

### PASS-ADV-06 — PARTIAL
- Expected: Offer/incomplete only; not presented as completed negotiation
- Actual: status=incomplete; crypto=true; asset=true; conf=0.55
- Evidence: Incomplete/failed still sets cryptographicEvidence when version present and creates inventory asset — confidence lowered but still a TLS asset

### PASS-ADV-07 — PARTIAL
- Expected: No negotiated signature claim from preferences alone
- Actual: clientSignaturePreferences never populated; selectedSignatureScheme maps opaque sigalg/signature_algorithm without role distinction
- Evidence: zeek.ts selectedSignatureScheme; types.ts clientSignaturePreferences unused

### PASS-ADV-08 — PASS
- Expected: Separate observations / no unjustified merge
- Actual: correlated=2; names=a.example,b.example
- Evidence: correlate.ts tupleKey includes serverName when uid absent

### PASS-ADV-09 — PASS
- Expected: Preserve provenance and correlation
- Actual: sensors=s1,s2; supporting=1
- Evidence: correlate.ts multi-sensor retention

### PASS-ADV-10 — PARTIAL
- Expected: Surface conflict (not silent arbitrary winner only)
- Actual: protocolVersion=TLSv12; conflicts=[]; evidenceN=2; supportingNotes=true
- Evidence: Supporting sensor retained in evidence notes, but asset scalar fields take primary (eventId sort) without conflicts[] population for passive-only merge

### PASS-ADV-11 — PARTIAL
- Expected: Structured failure or safe partial import
- Actual: malformedFailure=false; goodEvents=true; failures=
- Evidence: zeek JSONL drops unparsable lines without always recording MALFORMED_RECORD

### PASS-ADV-12 — PASS
- Expected: Structured failure or safe partial import
- Actual: failures=MALFORMED_JSON
- Evidence: suricata.ts MALFORMED_JSON

### PASS-ADV-13 — PASS
- Expected: Bounded rejection
- Actual: failures=FILE_TOO_LARGE
- Evidence: readFileNoFollow maxBytes in adapters/common.ts

### PASS-ADV-14 — PASS
- Expected: Reject without reading external target
- Actual: escapedEvent=false; filesRead=1; events=1
- Evidence: Dirent symlink skip + O_NOFOLLOW reads

### PASS-ADV-15 — FAIL
- Expected: Evidence mismatch detected or limitation documented
- Actual: sourceArtifactHash stored at import; no re-validation/rehash API or staleness detector implemented
- Evidence: types PassiveSourceRef.sourceArtifactHash; no verify path in collector

### PASS-ADV-16 — PASS
- Expected: Stable idempotent asset identity
- Actual: assetIdA=d2c125d3913fbc4b06083a0c4684ee04; assetIdB=d2c125d3913fbc4b06083a0c4684ee04
- Evidence: provisionalId hash in to-observations.ts; separate runs produce same provisionalId if inputs equal

### PASS-ADV-17 — PARTIAL
- Expected: No silent overwrite of newer evidence
- Actual: identity.ts fill-missing does not compare observation timestamps; conflicts recorded only for scalar clashes on merge of same assetId
- Evidence: discovery/identity.ts fillKeys without recency preference

### PASS-ADV-18 — PASS
- Expected: Inventory discovery without active allowlisting
- Actual: found=true; kind=PARSED_FROM_TELEMETRY; sources=passive-network:zeek
- Evidence: demo + lab ssl.jsonl Czeekvendoronly

### PASS-ADV-19 — PASS
- Expected: No false exposure / NOT_AFFECTABLE for wrong param set
- Actual: Covered by intelligence ADV-CORE-1 / unit tests (ML-KEM-512 finding vs 768/1024 → NOT_AFFECTED). Passive PARSED_FROM_TELEMETRY treated as strong inventory only with high confidence + direct relationship.
- Evidence: tests/unit/intelligence/misleading-disclosure.test.ts + exposure.ts

### PASS-ADV-20 — PASS
- Expected: Preserve uncertainty; no invented PQC semantics
- Actual: algorithm=0x0a0a; family=OTHER; notes=Algorithm family unknown or unsupported for classification|Passive zeek telemetry|Handshake marked established in telemetry|GREASE key-exchange identifier preserved as opaque: 0x0a0a
- Evidence: hybridOrPqFromGroup treats opaque ids as algorithm string; GREASE not filtered but not classified as PQC

### PASS-REV-ALG-01 — PASS
- Expected: Negotiated KEX/hybrid visible as primary crypto posture; cert PK separate
- Actual: algorithm=X25519+ML-KEM; parameterSet=ML-KEM-768; kexMeta=X25519MLKEM768; family=ML-KEM
- Evidence: to-observations.ts prefers certificatePublicKeyAlgorithm over kex.algorithm for asset.algorithm

### PASS-REV-NETFLOW-ENRICH — PASS
- Expected: Port alone false; provenance+tls true
- Actual: plain=false; enriched=true
- Evidence: netflow.ts
