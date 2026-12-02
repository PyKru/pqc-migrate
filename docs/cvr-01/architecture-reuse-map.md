# CVR-01 Architecture Reuse Map

**Phase:** 0 (discovery only — no CVR-01 feature coding in this document’s creation)  
**Baseline tip:** `57aba0f`  
**Branch:** `main`  
**Package:** `0.1.0`  

CVR-01 **must consume** these interfaces. It must **not** create parallel trust, integrity, custody, or migration-assurance engines.

---

## 1. Discovery

| Item | Detail |
|---|---|
| Location | `discovery/` — collectors under `discovery/collectors/{tls,certificates,ssh,source-code,dependencies,passive-network}/` |
| Public interface | `discovery/index.ts` → `runDiscovery`, `listCollectors`, identity/classify/cbom/custody exports |
| Key types | `CryptographicAsset`, observation provenance, SEM property fields (`negotiatedKeyExchange`, `certificatePublicKeyAlgorithm`, `certificateSignatureAlgorithm`, offers vs selected) |
| Existing tests | `npm run test:discovery` (60); `npm run test:passive-network` (35) |
| CVR integration | Inventory source for exposure matching; never invent negotiated properties from offers/NetFlow |
| Modification | **Reuse unchanged** for CVR-01 collectors; extend only if case persistence needs inventory snapshot references |
| Security assumptions | Path containment / O_NOFOLLOW reads; passive ≠ direct observation |
| Limitations | Sensor coverage gaps; NAT/LB identity (TB-REV-04); capability ≠ usage |

---

## 2. Inventory and CBOM

| Item | Detail |
|---|---|
| Location | `discovery/types.ts`, `discovery/identity.ts`, `discovery/cbom-bridge.ts`, `discovery/classify.ts` |
| Public interface | Asset identity, merge/dedupe, `discoveryInventoryToCbom` |
| Existing tests | Discovery + passive-network suites; SEM probes |
| CVR integration | Exact asset IDs + cryptographic-property separation for claim matching |
| Modification | **Reuse unchanged**; CVR case stores references to asset IDs / snapshot digests |
| Security assumptions | Distinct service vs certificate identity; no silent collapse |
| Limitations | Incomplete inventory ⇒ UNKNOWN, not NOT_AFFECTED |

---

## 3. Intelligence (research → exposure → recommend)

| Item | Detail |
|---|---|
| Location | `intelligence/{ingest,normalize,match,exposure,recommend,reassess,orchestrator,types,knowledge,sources}/` |
| Public interface | `runIntelligencePipeline`, `assessExposures`, `matchFindingsToInventory`, `generateRecommendations`, `reassessAgainstInventory`, `createLocalFixtureAdapter`, knowledge registry |
| Domain entities already present | `CryptographicFinding`, `InventoryMatch`, `ExposureAssessment` (states CONFIRMED/POTENTIAL/NOT_AFFECTED/UNKNOWN/REQUIRES_EXPERT_REVIEW), `MigrationRecommendation`, `ResearchSourceReference` |
| Existing tests | `npm run test:intelligence` (72 incl. early CVR exercise); misleading-disclosure adversarial |
| CVR integration | **Primary** claim extraction, matching, exposure, recommend, reassess path |
| Modification | **Extend carefully** — add case/disclosure/risk/plan wrappers that call these APIs; do not fork exposure state machine |
| Security assumptions | News/secondary skipped for claims; authenticity ≠ validity; param-set non-generalization |
| Limitations | Remote NIST/CISA/NVD/IACR adapters **registered but disabled**; local fixtures only in v1 |

---

## 4. Evidence integrity

| Item | Detail |
|---|---|
| Location | `intelligence/evidence-trust.ts`; `discovery/collectors/passive-network/verified-snapshot.ts`; passive artifact manifest verify |
| Public interface | `requiresArtifactIntegrity`, `evaluateAssetEvidenceTrust`, `createVerifiedArtifactSnapshot(Sync)`, decisive-state gating |
| Existing tests | `test:e2e-exp-01`, TB-REV suites, `review:e2e-trust-boundary{,-r2,-r3}` |
| CVR integration | Every exposure decision that uses bound artifacts must call authoritative re-hash path |
| Modification | **Reuse unchanged** |
| Security assumptions | Path+digest binding authority; classification cannot waive integrity (TB-REV-02-R2) |
| Limitations | Same-privilege mint/write; post-assess consumers outside gate |

---

## 5. Inventory custody (INV-CUST)

| Item | Detail |
|---|---|
| Location | `discovery/inventory-custody.ts`; wired in discovery orchestrator + evidence-trust gate |
| Public interface | `mintInventoryCustodyReceiptForArtifact`, `verifyInventoryCustodyReceipt`, `mintInventoryCustodyReceiptsForAssets`, `findCustodyReceiptForBinding` |
| Existing tests | `tests/unit/intelligence/inv-cust-inventory-custody.test.ts`; Round-2/3 DIGFORGE probes |
| CVR integration | Pass `inventoryCustodyReceipts` into assess/reassess; reject forged digests without receipt |
| Modification | **Reuse unchanged** |
| Security assumptions | HMAC authenticates process-minted path+digest; not source truthfulness |
| **Status boundary** | Store IR **`PASS_WITH_LIMITATIONS`** — commits `6a09229` / `c25e660`; tip disposition `docs/assurance/inventory-custody/independent-review.md`. **CVR-01 must not promote this to unqualified VERIFIED / enterprise custody / A1 complete.** |

---

## 6. Migration assurance

| Item | Detail |
|---|---|
| Location | `migration/assurance/` (`run`, `verify`, `subject-binding`, `store`, `evidence`, `lock`, `commit`, …) |
| Public interface | `runAssuranceMigration`, `resumeAssuranceRun`, `rollbackAssuranceRun`, `verifyAssuranceStore`, `authorizeFromRecommendation`, subject binding types |
| Existing tests | `test:assurance`, `:adversarial`, `:p0`, `:p0-1`; E2E-EXP-03 subject binding |
| CVR integration | **Only** execution engine for approved response ops; bind disclosure/claim/exposure/plan/recommendation/asset/operation |
| Modification | Thin CVR→assurance adapter for ID binding; **no second executor** |
| Security assumptions | Mandatory subject binding; durable checkpoints; authorize-gated mutate |
| Limitations | Intelligence↔assurance ID join historically incomplete (E2E verdict gap) — CVR-01 must close *binding* without weakening gates |

---

## 7. Early Emergency CVR slice (pre–CVR-01)

| Item | Detail |
|---|---|
| Location | `intelligence/cvr/` (`workflow`, `strategy`, `types`); demos `examples/cvr-lab/`, `npm run demo:cvr:anthropic`, `npm run test:cvr` |
| Public interface | `runEmergencyCvr`, strategy helpers |
| What it already covers | 7-stage spine; secondary-source preservation; KEM vs signature strategy; no universal hybrid; INV-CUST/E2E boundary notices |
| Gaps vs CVR-01 | No durable VulnerabilityResponseCase; no separate RiskAssessment entity; no approval binding; no runtime validation false-success; no full CVR-01..20 matrix; no `pqc cvr` CLI; thin domain vs §4 entities |
| Modification | **Integrate / evolve** into CVR-01 case lifecycle — do not maintain a parallel competing product surface |
| Guardrail | Anthropic-style fixtures remain **synthetic/secondary**; never encode rumors as confirmed findings |

---

## 8. CLI

| Item | Detail |
|---|---|
| Location | `cli/pqc-migrate.ts` (`npm run pqc`) |
| Current commands | discovery/assess/migrate/TLS hybrid/assurance-oriented ops — **no `cvr` subcommand** |
| CVR integration | Add `cvr` subcommands in later phase, consistent with `--authorize YES` and JSON/YAML output |
| Modification | Additive CLI only; no silent migrate |

---

## 9. Hybrid crypto (planner constraint)

| Item | Detail |
|---|---|
| Location | `core/crypto/hybrid-*.ts`; `migration/planning/destination-profile.ts` (`hybridRole: "transition-only"`); CONTRACTS |
| CVR integration | Planner may recommend hybrid **KEM** only for key-establishment findings with defined constructions; never for signature findings; never invent untested combinations |
| Modification | Wire purpose-aware planner on top; reuse implementations |

---

## 10. Test / demo commands (baseline inventory)

| Script | Role |
|---|---|
| `test:cvr` | Early Anthropic exercise (5 tests) — expand in CVR-01 |
| `demo:cvr:anthropic` | Synthetic announcement exercise |
| `test:intelligence` / `demo:intelligence*` | Intelligence pipeline |
| `test:discovery` / `test:passive-network` / `review:passive-network*` | Discovery + SEM/ADV probes |
| `test:assurance*` | Migration assurance |
| `test:e2e-exp-*` / `review:e2e-trust-boundary*` | Exposure + TB-REV |
| `npm test` | Full suite |

---

## Unavoidable interface extensions (anticipated — not implemented in Phase 0)

1. Durable **VulnerabilityResponseCase** persistence + state machine (new module under `intelligence/cvr/` or `cvr/`).  
2. Explicit **RiskAssessment** distinct from recommendation priority.  
3. **Approval** binding invalidating stale plans.  
4. Runtime **ValidationResult** that can fail after migration command success.  
5. CLI `pqc cvr …` surface.  
6. Stronger case↔assurance subject fields (`disclosureId`, `claimId`, `responsePlanId`, …).

All extensions must call existing evidence-trust, custody, match, exposure, and assurance APIs — not reimplement them.

---

## Appendix — denser Phase 0 inventory (cross-link)

A collector-level / export-level inventory produced during Phase 0 discovery lives in the Project Agent Store:

`/cursor/stores/bc-0cb86bf3-7e2a-4671-bb84-a1b911b4461d/internal/cvr-01-phase0-reuse-inventory.md`

Additional Phase 0 findings from that inventory (already consistent with this map):

| Finding | Implication for Phase 1+ |
|---|---|
| Early CVR migration intents do not yet call `authorizeFromRecommendation` / `runAssuranceMigration` | Phase 4 must compose assurance APIs, not invent a second executor |
| `recommend.ts` under-wires `review-hybrid-construction` | Phase 3 planner must use purpose-aware actions; do not treat current recommend as complete hybrid policy |
| `discovery/prioritize.ts` exports a distinct `MigrationRecommendation` type from `intelligence/recommend.ts` | CVR must not conflate discovery priority hints with intelligence recommendations |
| Passive integrity also lives in `discovery/collectors/passive-network/integrity.ts` | Reuse alongside `evidence-trust.ts` / verified-snapshot — no third integrity stack |
