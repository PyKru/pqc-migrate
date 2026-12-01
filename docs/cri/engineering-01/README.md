# CRI-ENGINEERING-01 — First Executable Research Intelligence Vertical Slice

| Field | Value |
|---|---|
| Assignment | `CRI-ENGINEERING-01` |
| Status | **`CRI_ENGINEERING_01_VERTICAL_SLICE_COMPLETE`** (superseded in-tree by [`../engineering-02/`](../engineering-02/) under same `cri/` module) |
| Authorization | This assignment (scoped A5 for CRI-01/02 research-intelligence slice only) |
| Schema | `cri-srm-1.0.0` |
| Module | [`cri/`](../../../cri/) |
| CLI | `npm run demo:cri` / `npx tsx cli/pqc-migrate.ts cri demo` |
| Tests | `npm run test:cri` |
| CRI-00 | Unchanged — still `CRI_00_AWAITING_EXTERNAL_ORGANIZATIONAL_DECISION` |
| Phase 3 | **Not authorized** / not implemented |
| Phase 2 verdict | Preserved — no assurance-boundary changes |

## What works (executable)

1. **Ingestion** — local research artifact → content digest, provenance, quarantined trust class; source assertions vs independently verified facts distinguished at claim dimension level.
2. **Versioned SRM** — foundations, problem families, algorithms/families, exact `ParameterSet` (tuple hash), attack models, claims, evidence links, complexity/resource/experiment/practicality records.
3. **Attack assessment** — orthogonal dimensions; asymptotic/theory never auto-promoted to practical exploitability; favorable quantum estimates refused as established fact.
4. **Applicability engine** — verdicts: `APPLICABLE` · `PARTIALLY_APPLICABLE` · `NOT_APPLICABLE` · `INSUFFICIENT_EVIDENCE` · `CONFLICTING_EVIDENCE`. Family-only match never yields silent `APPLICABLE`.
5. **Evidence lifecycle** — retraction, integrity failure, and parameter supersession invalidate dependent determinations; contradictory evidence retained; history preserved.
6. **CLI** — reproducible `cri demo|catalog|ingest|verify|status|pipeline`.
7. **Real case** — Module-LWE subset asymptotic claim fixture processed end-to-end against mixed ML-KEM estate (`cri/cases/module-lwe-e2e.ts`).

## Adversarial coverage

| Scenario | Test |
|---|---|
| Module-LWE generalized to all lattice | `tests/unit/cri/adversarial.test.ts` |
| Theory → practical misrepresentation | same |
| Favorable quantum as fact | same |
| Retraction after exposure-like conclusion | same |
| Parameter mismatch claim vs asset | same |
| Forged/modified source | same |
| Contradictory independent claims | same |
| Missing parameter metadata | same |
| Stale applicability after param change | same |

## Capabilities vs limitations

| Capability | Limitation |
|---|---|
| Executable claim→parameter→asset matching | Not connected to production inventory scanners |
| Quarantined research path | No broker elevation / INTEGRITY_VERIFIED auto-promotion in this slice |
| Parameter-aware catalog (ML-KEM) | Catalog is identity metadata, not a cryptanalytic oracle |
| Explicit uncertainty | Does not invent experimental or mathematical validation |
| Shared CRI-01/02 model start | Full CRI-01 foundation mapping UX and CRI-02 complexity workflows still incomplete |
| — | OrganizationalApplicability reserved (Phase 3) |
| — | CRI-00 residual owners/decisions still external |

## How to reproduce

```bash
npm run test:cri
npm run demo:cri
```

## Non-goals honored

- No production network scanning or automated migration  
- No automatic vulnerability declaration from unverified research  
- No fabricated experimental/mathematical validation  
- No Phase 3 / assurance-boundary edits  
- CRI-00 disposition hold untouched  
