# Cryptographic Vulnerability Intelligence — Final Engineering Report

**Status:** `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`  
**Package version:** `0.1.0` (unchanged)  
**Baseline:** current `main` at implementation start — `85b5793aa5934b325fd277d6261f051096ea80f3`  
**Environment:** Node.js 22-compatible (`engines` in package.json), vitest 5.x

> User direction: ignore the earlier reported baseline commit; use `main` HEAD as baseline.

---

## 1. Baseline

```text
git rev-parse HEAD
85b5793aa5934b325fd277d6261f051096ea80f3
# fix(security): close CodeQL filesystem TOCTOU and insecure temp alerts
```

## 2. Existing tests before / after

| Suite | Command | Result |
|-------|---------|--------|
| Discovery | `npm run test:discovery` | **20/20** passed (pre- and post-) |
| Intelligence | `npm run test:intelligence` | **13/13** passed (incl. misleading-disclosure core scenario) |
| Full suite | `npm test` | See latest push CI / local `npm test` after ADV-CORE-1 |

## 3. Architecture decisions

- New `intelligence/` module; discovery/migration APIs preserved
- Modular stages (ingest → normalize → map/match → expose → recommend → reassess)
- Local allowlisted fixtures first; remote sources registered but disabled
- Reuse `discovery` `CryptographicAsset` — no duplicate inventory model
- Confidence and priority kept separate; fail closed to UNKNOWN / POTENTIAL / EXPERT_REVIEW

## 4. Components implemented

`types`, `sources/registry`, `sources/adapter`, `sources/local-fixture`, `ingest`, `normalize`, `knowledge/registry`, `match`, `exposure`, `recommend`, `reassess`, `orchestrator`, `index`, demo script, unit tests, docs under `docs/intelligence/`.

## 5. Research sources supported

- **Enabled:** local synthetic lab (`src-local-synthetic`)
- **Registered disabled:** NIST CSRC, CISA, NVD/CVE, IACR ePrint (future remote adapters)

## 6. Provenance controls

Content SHA-256, retrieval timestamp, parser version, authenticity enum, publication type, secondary-reporting flag, supersession links, knowledge-base + engine versions on assessments.

## 7. Algorithm / assumption coverage

ML-KEM, ML-DSA, SLH-DSA, RSA, ECDSA, ECDH, EdDSA, Hybrid KEM; MLWE/LWE/MSIS/SIS/IF/DLP/ECDLP/hash assumptions; parameter sets per family.

## 8. Parameter-set limitations

Mismatch → `NOT_APPLICABLE` / not-affected-by-finding. No family-wide auto-implication. Unknown parameter → potential/unknown path.

## 9. Inventory matching accuracy

Preserves observation kind, detection category, environment, capability-only deps, comment/string weakness, PK vs signature fields via discovery assets.

## 10. Exposure-state behavior

All five mandatory states implemented with adversarial tests (weak research ≠ confirmed; theoretical MLWE ≠ confirmed; RSA deprecation can confirm on direct TLS evidence).

## 11. Confidence and prioritization

Exposure confidence from evidence strength; recommendation priority tiers with explanations; confidence never substituted for urgency.

## 12. Recommendations

Asset/finding/exposure-linked actions with prerequisites, verification requirements, rollback considerations; no auto-execution.

## 13. Reassessment

`applyFindingRevisions` + `reassessAgainstInventory` preserve history, supersede recommendations, record state transitions (`changeReason` / `priorAssessmentId`).

## 14. Adversarial tests

See `docs/intelligence/adversarial-test-matrix.md`. Executed via `npm run test:intelligence` → 13/13.

**Central value-proposition scenario** (`npm run demo:intelligence:adversarial`): sensational “ML-KEM broken” news + theoretical ML-KEM-512-only primary paper + multi-parameter inventory + unused dependency → **0 `CONFIRMED_AFFECTED`**, news skipped, 768/1024 `NOT_AFFECTED_BY_THIS_FINDING`, in-scope assets `REQUIRES_EXPERT_REVIEW` only. Evidence: `docs/evidence/intelligence/adversarial-misleading-disclosure.md`.

## 15. Full regression

`npm test` → **275/275** passed after implementation.

## 16. Demonstration

```bash
npm run demo:intelligence
```

Wave1: findings 3; confirmed 1; potential 6; not-affected 1; expert-review 6.  
Wave2: findings 5; transitions 10; history preserved.  
Artifacts: `docs/evidence/intelligence/*`.

**All demo research is explicitly SYNTHETIC / FICTIONAL.**

## 17. Security limitations

No live remote fetch; SSRF helper rejects arbitrary URLs; path containment; size limits; no private keys in fixtures; inventory not transmitted externally.

## 18. Unsupported claims / gaps

- Not a production threat-intelligence feed
- Not FIPS/certification
- Not automatic migration
- Remote adapters not enabled
- Knowledge base starter coverage only
- No PDF/HTML parser

## 19. Technical debt

- CLI `pqc intelligence` surface not yet wired
- UI reports not built
- Remote adapter implementation pending
- Expert-review workflow is status-only (no human queue UI)

## 20. Recommended next milestone

Enable allowlisted remote NIST/CISA/NVD adapters with redirect validation and rate limits; wire CLI + executive UI; deepen knowledge base; integrate assessment artifacts into migration assurance evidence packages.

---

**Final status:** `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`
