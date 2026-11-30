# Findings — CVR-01 Phase 2 Independent Review (`dd24a62`)

## Summary

| ID | Severity | Title |
|---|---|---|
| F-P2-01 | **High** | Downstream ops not fail-closed after artifact substitution |
| F-P2-02 | **High** | Adversarial `claims[]` can yield EXACT/affected practical scope without body corroboration |
| F-P2-03 | **High** | `expertReviewState=COMPLETED` forgeable at assessment creation |
| F-P2-04 | **High** | Retraction does not auto-persist `stale=true` without `propagateDisclosureChange` |
| F-P2-05 | Medium | Local allowlist success labeled `AUTHENTICATED` |
| F-P2-06 | Medium | ML-DSA parameter-set sibling isolation incomplete |
| F-P2-07 | Medium | `assessmentConfidence` not evidence-gated |
| F-P2-08 | Low | `IngestResearchResult` TypeScript interface omits runtime `disclosure` field |
| F-P2-09 | Informational | Attacker-model taxonomy mostly free-text |
| F-P2-10 | Informational | Phase 1 store-boundary hash-chain limitation retained |

---

### F-P2-01 — High

- **Commit:** `dd24a62` · **Module:** `cvr/research/ingest.ts`, `extract.ts`, `assess.ts`, `pipeline.ts`
- **Reproduction:** `npx tsx scripts/cvr-phase2-independent-review-probes.ts` → P-R1-02
- **Expected:** Verify failure fail-closes extract/assess/scope
- **Actual:** `verify.ok=false` but structuredClaims extract + assess succeed
- **Impact:** Stale/substituted artifact can still feed new claims if caller bypasses file or uses overrides
- **Exploitability:** Requires write access to stored artifact path or API caller privilege
- **Remediation:** Gate extract/assess/scope on fresh `verifyDisclosureArtifact`; refuse structuredClaims when stored artifact fails verify
- **Regression test:** Scenario F end-to-end fail-closed

### F-P2-02 — High

- **Module:** `extract.ts`, `normalize.ts`, `scope.ts`
- **Reproduction:** probe P-R2-01
- **Expected:** Contradictory body vs `claims[]` → unsupported / expert-review required, not EXACT practical
- **Actual:** `PRACTICAL_ATTACK_DEMONSTRATED` + `scopeConfidence=EXACT` + `relationship=affected`
- **Impact:** Unsupported practical vulnerability conclusion at technical-scope layer
- **Remediation:** Corroboration policy; force `REQUIRES_EXPERT_REVIEW` before EXACT for practical categories; or treat `claims[]` as untrusted until HUMAN_REVIEWED
- **Regression test:** Body/claims contradiction fixture

### F-P2-03 — High

- **Module:** `cvr/research/assess.ts`
- **Reproduction:** P-R4-01
- **Expected:** COMPLETED only via gated transition
- **Actual:** Create-time COMPLETED accepted
- **Remediation:** Disallow COMPLETED on create; require `transitionExpertReview` from IN_PROGRESS
- **Regression test:** forge-completed-review probe

### F-P2-04 — High

- **Module:** `service.enrichDisclosure`, `detectStaleAssessments`, `propagateDisclosureChange`
- **Reproduction:** P-R5-01 / P-R5-01b
- **Expected:** Retraction immediately marks assessments/scopes stale or blocks “current” reads
- **Actual:** `stale` remains false until explicit propagate; detect lists logically stale without persisting
- **Remediation:** Auto-propagate on correctionStatus change; or current-view APIs that always apply detectStale
- **Regression test:** retraction-without-propagate must not expose current=true

### F-P2-05 — Medium

- **Module:** `ingest.ts` `mapAuthenticity`
- **Remediation:** Use `ALLOWLISTED_LOCAL` for local fixture success; reserve `AUTHENTICATED` for stronger evidence

### F-P2-06 — Medium

- **Module:** `normalize.ts`
- **Remediation:** Mirror ML-KEM sibling exclusion for ML-DSA-44/65/87 (and similar families)

### F-P2-07 — Medium

- **Module:** `assess.ts`
- **Remediation:** Cap confidence by evidence/outcome class; refuse high confidence for `UNSUPPORTED_OR_UNCLEAR_CLAIM`

### F-P2-08 — Low

- Fix interface to include `disclosure: VulnerabilityDisclosure`

### F-P2-09 / F-P2-10 — Informational

Documented limitations; no silent claim that Phase 1 chain is administrator-proof.
