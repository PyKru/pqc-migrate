# CVR-01 Phase 2 — Threat Model

**Status:** Documentation only — Phase 2 **not authorized**  
**Scope:** Research ingestion → provenance → claim extraction/normalization → research assessment → technical scope  
**Out of scope threats:** Organizational exposure fraud, migration sabotage (later phases)

---

## 1. Assets to protect

| Asset | Why |
|---|---|
| Original research/disclosure bytes | Scientific and legal audit trail |
| Provenance metadata (source, times, digests) | Detect substitution and silent edits |
| Normalized claims & assessments | Downstream decisions will consume these |
| Case isolation | Prevent cross-tenant / cross-case poisoning |
| Operator understanding | Headlines must not become false “breaks” |

---

## 2. Adversaries / abuse cases

| Actor | Goal |
|---|---|
| Malicious or compromised “research” publisher | Inject false breaks / broaden scope |
| Local attacker with store write | Forge disclosures, rewrite history digests, stale approvals |
| Confused deputy / SSRF | Abuse ingest to hit internal URLs |
| Supply-chain fixture tampering | Swap lab artifacts under allowlisted roots |
| Overconfident automation | Model extraction presented as verified cryptanalysis |
| Insider operator error | Overwrite artifacts; collapse parameter sets |

---

## 3. Trust boundaries

```
[Untrusted source text/headline]
        |  allowlisted adapter / local fixture only (Phase 2A)
        v
[Raw artifact + digest] --verify--> [Authoritative integrity APIs]
        |
        v
[Disclosure record in CVR case store]  (authenticity status)
        |
        v
[Extracted claims]  (extraction method + field evidence)
        |
        v
[ResearchAssessment]  (scientific confidence ≠ authenticity)
        |
        v
[CryptographicScope]  (technical scope ≠ organizational exposure)
```

External network is **untrusted**. Allowlist membership is **not** scientific endorsement.  
Phase 1 history chain is **inside** the store trust boundary (accepted limitation @ `87b817d`).

---

## 4. Threat → control mapping

| Threat | Control (post-auth implementation contract) |
|---|---|
| Arbitrary URL fetch / SSRF | Deny remote by default; registry allowlist; `assertNoArbitraryUrlFetch`; disabled remote adapters until dedicated design |
| Symlink / path escape | P0.1 `prepareContainedStoreDir`, `assertNotSymlink`, safe run IDs |
| Artifact swap after ingest | Persist digest; re-verify via evidence-trust paths before treating as current evidence |
| Truncation / oversized / bad content-type | Size caps; explicit content-type allowlist; fail closed |
| Duplicate / revision confusion | Content-hash identity + explicit version/supersession links; never overwrite original bytes |
| Cross-case substitution | Phase 1 caseId checks on save/service |
| Fake “human-reviewed” / verified labels | Extraction origin enum; forbid elevating `MODEL_ASSISTED` to verified fact |
| Parameter-set overgeneralization | Mandatory unknown-vs-exact fields; tests ML-KEM-512 ⇏ 768/1024 |
| Role conflation (RSA enc vs sig, ECDH vs ECDSA) | Knowledge registry + role-class checks (intelligence/cvr strategy patterns) |
| Headline ≠ body | Multi-claim extraction; assessment must cite body evidence; demo scenario |
| Silent correction | New disclosure/claim/assessment versions; stale assessment flags for later phases |
| Concurrent lost updates | Mandatory `expectedRevision` + store lock |
| History forge | Genesis + chain verification (store-local only) |
| Stale approval display (R2-09c) | Tracked observation; residual auth still fail-closed; optional hardening separate |

---

## 5. Failure modes (must fail closed)

1. Source authentication failed / unavailable → authenticity reflects failure; no “verified claim” path.  
2. Digest mismatch on reload → reject evidence use.  
3. Missing evidence reference for extracted field → reject claim persistence or mark field unknown + warning (prefer reject for required fields).  
4. Unsupported/malformed artifact → structured error; run continues for other docs where safe.  
5. Supersession cycle / cross-case ref → `CvrDomainError`.  
6. Model-assisted uncertain fields → remain unknown; expert-review recommended/required as assessed.  
7. Attempted organizational exposure output in Phase 2 APIs → out of contract (must not ship).

---

## 6. Non-goals of this threat model

- Preventing a privileged administrator from rewriting the entire case store (accepted Phase 1 limitation).  
- Independently proving novel cryptanalysis.  
- Guaranteeing completeness of all public research.  
- Replacing INV-CUST / PASS-ADV-15 / SEM / E2E TB verdicts.

---

## 7. Residual risks after controls

| Residual risk | Disposition |
|---|---|
| Whole-store rewrite | Accepted limitation; document honestly |
| Incorrect human/expert assessment | Expert-review workflow; immutable history |
| Disabled remote sources delay coverage | Intentional; fixtures first |
| R2-09c misleading approvalStatus at rest | Non-blocking follow-up |
| Taxonomy gaps in knowledge registry | Expert review + incremental KB updates (not silent invention) |
