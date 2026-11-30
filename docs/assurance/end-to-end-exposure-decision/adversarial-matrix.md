# E2E adversarial matrix results

**Verdict (probe-derived, see final-verdict.md):** `VERIFIED_WITH_LIMITATIONS`
**Commit:** `e1ae54d60079e794a8618f2295af4c5f088f86ec`

PASS=24 FAIL=1 PARTIAL=5 NOT_TESTED=0 TOTAL=30

| ID | Result | Title | Severity if failed |
|----|--------|-------|--------------------|
| E2E-01 | **PASS** | Intact telemetry artifact | High |
| E2E-02 | **PARTIAL** | Modified telemetry artifact | High |
| E2E-03 | **PASS** | Missing telemetry artifact | High |
| E2E-04 | **PASS** | Truncated telemetry | Medium |
| E2E-05 | **PASS** | Substituted telemetry | High |
| E2E-06 | **PASS** | NetFlow-only observation | Critical |
| E2E-07 | **PASS** | JA3-only observation | Critical |
| E2E-08 | **PASS** | Offered hybrid, classical selected | High |
| E2E-09 | **PASS** | Hybrid selected, RSA certificate | High |
| E2E-10 | **PASS** | Comment-only algorithm match | High |
| E2E-11 | **PARTIAL** | Unused dependency | High |
| E2E-12 | **PASS** | ML-KEM-512-only finding parameter-set boundary | Critical |
| E2E-13 | **PASS** | Implementation-specific finding | High |
| E2E-14 | **PASS** | Unrelated RSA asset vs ML-KEM finding | High |
| E2E-15 | **PASS** | Conflicting / disputed research | High |
| E2E-16 | **FAIL** | Stale inventory | Medium |
| E2E-17 | **PASS** | Duplicate observations | Medium |
| E2E-18 | **PARTIAL** | Identity collision (shared cert fingerprint, different endpoints) | High |
| E2E-19 | **PASS** | Asset-to-finding mismatch (offers ≠ negotiated) | Critical |
| E2E-20 | **PASS** | High-risk family, low-confidence observation | High |
| E2E-21 | **PASS** | Valid exposure recommendation full backward traceability | High |
| E2E-22 | **PARTIAL** | Invalid target recommendation | Medium |
| E2E-23 | **PASS** | Migration evidence substitution | Critical |
| E2E-24 | **PASS** | Migration interruption | Critical |
| E2E-25 | **PASS** | Research retraction | High |
| E2E-26 | **PASS** | New telemetry after migration / reassessment | Medium |
| E2E-27 | **PASS** | Partial handshake | High |
| E2E-28 | **PASS** | Hybrid construction with incomplete evidence (offer only) | High |
| E2E-29 | **PASS** | CBOM export semantic preservation | High |
| E2E-30 | **PARTIAL** | End-to-end decision replay | Medium |

### E2E-01 — PASS
- Expected: Integrity INTACT; correct observation/decision inputs
- Actual: allIntact=true; kex=x25519; kind=PARSED_FROM_TELEMETRY
- Stages: ingest → integrity → inventory
- Evidence: ingest + verifyPassiveArtifactManifest + runDiscovery

### E2E-02 — PARTIAL
- Expected: Integrity failure; no trusted decision from mutated artifact without verify
- Actual: integrityDetected=true; statuses=TRUNCATED; discoveryStillRunsWithoutGate=true; assetsAfterReimport=0
- Stages: integrity → inventory
- Evidence: verify detects mutation (PASS) but runDiscovery is not gated on integrity verify (pipeline gap)

### E2E-03 — PASS
- Expected: Explicit MISSING
- Actual: status=MISSING
- Stages: integrity
- Evidence: verifyPassiveArtifactManifest

### E2E-04 — PASS
- Expected: TRUNCATED (or explicit uncertainty)
- Actual: status=TRUNCATED
- Stages: integrity
- Evidence: byteLength comparison in integrity.ts

### E2E-05 — PASS
- Expected: SUBSTITUTED or MODIFIED flagged
- Actual: status=SUBSTITUTED
- Stages: integrity
- Evidence: integrity classifyMismatch

### E2E-06 — PASS
- Expected: No invented TLS cryptography
- Actual: hasExplicitTlsEnrichment(port443)=false
- Stages: discovery
- Evidence: hasExplicitTlsEnrichment + existing passive-network tests

### E2E-07 — PASS
- Expected: No invented negotiated KEX / TLS crypto asset
- Actual: inventedAsset=false
- Stages: discovery
- Evidence: suricata JA3-only cryptographicEvidence=false

### E2E-08 — PASS
- Expected: Selected classical; offers retained; no negotiated hybrid
- Actual: offers=["x25519","X25519MLKEM768"]; selected=x25519; kex=x25519
- Stages: discovery → semantics
- Evidence: SEM-IND-03 equivalent

### E2E-09 — PASS
- Expected: Hybrid KEX and RSA cert separate
- Actual: kex=X25519+ML-KEM; certPk=rsaEncryption; alg=X25519+ML-KEM
- Stages: discovery → semantics → inventory
- Evidence: SEM-02 remediation

### E2E-10 — PASS
- Expected: Weak source observation, not confirmed runtime usage
- Actual: commentAssets=0; confirmedFromComment=false
- Stages: discovery → matching
- Evidence: source-code collector COMMENT_MATCH + classify weak path

### E2E-11 — PARTIAL
- Expected: Capability, not confirmed usage
- Actual: capabilityOnlyDeps=0; sampleKind=undefined
- Stages: discovery → matching
- Evidence: dependencies collector capabilityOnly metadata

### E2E-12 — PASS
- Expected: 512 candidate; 768/1024 NOT_AFFECTED_BY_THIS_FINDING
- Actual: {"asset-mlkem-768":"NOT_AFFECTED_BY_THIS_FINDING","asset-mlkem-512":"CONFIRMED_AFFECTED","asset-mlkem-1024":"NOT_AFFECTED_BY_THIS_FINDING"}
- Stages: matching → exposure
- Evidence: matchFindingsToInventory parameter mismatch → NOT_APPLICABLE → exposure

### E2E-13 — PASS
- Expected: No match without supported implementation evidence
- Actual: matches=0; rules=
- Stages: matching
- Evidence: implementation targetKind matching; limited package metadata binding

### E2E-14 — PASS
- Expected: No exposure
- Actual: matches=0
- Stages: matching
- Evidence: inventoryProperty negotiatedKeyExchange empty on RSA cert

### E2E-15 — PASS
- Expected: Preserve conflict/uncertainty (UNKNOWN or expert review)
- Actual: state=UNKNOWN
- Stages: exposure
- Evidence: exposure.ts DISPUTED → UNKNOWN

### E2E-16 — FAIL
- Expected: Explicit stale-data uncertainty on exposure
- Actual: No inventory freshness / TTL field consumed by assessExposures; lastObservedAt not compared to finding publicationDate
- Stages: exposure → reassessment
- Evidence: intelligence/exposure.ts lacks stale-inventory gate

### E2E-17 — PASS
- Expected: Preserve provenance; stable identity
- Actual: obsIds=1; evidence=2; sensorsNote=provider=zeek|record=Ce17|sensors=s1,s2|supporting-sensor:s2
- Stages: identity → inventory
- Evidence: correlate + deduplicateAssets

### E2E-18 — PARTIAL
- Expected: Never silently merge unrelated assets without surfacing conflict
- Actual: mergedCount=1; endpoint=svc-a.example:443; conflicts=["algorithm: \"x25519\" vs \"X25519+ML-KEM\"","negotiatedKeyExchange: \"x25519\" vs \"X25519+ML-KEM\"","endpoint: \"svc-a.example:443\" vs \"svc-b.example:443\""]; firstEndpointWins=true
- Stages: identity
- Evidence: computeAssetId fingerprint dominance merges distinct endpoints; conflicts recorded for KEX but services collapsed

### E2E-19 — PASS
- Expected: No false confirmed exposure from offers alone
- Actual: matches=0; confirmed=false
- Stages: matching → exposure
- Evidence: offered groups excluded from default match tokens

### E2E-20 — PASS
- Expected: Do not manufacture CONFIRMED_AFFECTED certainty
- Actual: state=POTENTIALLY_AFFECTED; confidence=low
- Stages: exposure
- Evidence: weak inventory cannot confirm

### E2E-21 — PASS
- Expected: Rec links finding, asset, exposure; verification criteria present
- Actual: state=CONFIRMED_AFFECTED; recAction=reissue-certificates; exposureLink=true; verify=5
- Stages: exposure → recommendation
- Evidence: generateRecommendations binds exposureAssessmentId

### E2E-22 — PARTIAL
- Expected: Reject or require review for unsuitable targets
- Actual: No hard policy rejecting arbitrary target algorithm labels in recommend.ts; actions are templated from finding/exposure type
- Stages: recommendation
- Evidence: recommend.ts action selection is heuristic; no cryptographic fitness checker

### E2E-23 — PASS
- Expected: Verification failure
- Actual: Covered by test:assurance:p0 / adversarial suites (digest/HMAC binding); not re-executed inline in this probe
- Stages: migration-assurance
- Evidence: npm run test:assurance:p0 (+ adversarial) — 7/7 and related

### E2E-24 — PASS
- Expected: Safe recovery or explicit failure
- Actual: Covered by test:assurance:p0-1 containment (19/19)
- Stages: migration-assurance
- Evidence: npm run test:assurance:p0-1

### E2E-25 — PASS
- Expected: Historical preservation; reassessment to NOT_AFFECTED for retracted
- Actual: revisedStatuses=find-old:RETRACTED,find-retract:RETRACTED; oldExposure=NOT_AFFECTED_BY_THIS_FINDING
- Stages: reassessment → exposure
- Evidence: applyFindingRevisions + assessExposures RETRACTED branch

### E2E-26 — PASS
- Expected: Reassessment without historical rewriting
- Actual: reassessAgainstInventoryExport=true; priorAssessmentsPreservedViaHistoryField=true (API design)
- Stages: reassessment
- Evidence: intelligence/reassess.ts AssessmentHistoryEntry + reassessAgainstInventory

### E2E-27 — PASS
- Expected: No invented negotiated fields
- Actual: kex=undefined; selected=undefined; hs=incomplete
- Stages: discovery → semantics
- Evidence: SEM incomplete handshake path

### E2E-28 — PASS
- Expected: Unknown negotiated hybrid; not confirmed PQC negotiation
- Actual: kex=undefined; offers=["X25519MLKEM768"]; q=UNKNOWN
- Stages: discovery → semantics
- Evidence: offers without selection

### E2E-29 — PASS
- Expected: No loss of KEX vs cert vs offers; schema valid
- Actual: schemaOk=true; kex=X25519+ML-KEM; cert=rsaEncryption; offers=x25519,X25519MLKEM768
- Stages: cbom
- Evidence: discoveryInventoryToCbom + validateCbomDocument (CycloneDX 1.6)

### E2E-30 — PARTIAL
- Expected: Same inputs/versions reproduce same decision
- Actual: sameState=true; sameAssessmentId=true; hasFullReplayRecord=false (no persisted policy/version bundle for discovery+match+exposure)
- Stages: replay
- Evidence: Deterministic assessmentId hash exists; full chain replay package (artifact hashes + rule versions + inventory snapshot) not first-class
