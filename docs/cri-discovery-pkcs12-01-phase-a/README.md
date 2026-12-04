
# CRI-DISCOVERY-PKCS12-01 — Phase A Pack

**Threat model, secret-safety contract, bag doctrine, adversarial canaries, and architecture decisions — before any parser/collector/registry code.**

| Field | Value |
|---|---|
| Mission | `CRI-DISCOVERY-PKCS12-01` Phase A |
| Repo baseline | Origin `krutik-shah/pqc-migrate` @ **`8c4da17c518862109bf7fb9b1f5e3b2e0b90d301`** |
| Prior gate | [`../cri-pkcs12-dependency-gate/dependency-report.md`](../cri-pkcs12-dependency-gate/dependency-report.md) — PKCS#12 **NOT_STARTED**; JWKS **RETAINED_IN_QUEUE** |
| Roadmap recon | [`../cri-roadmap-recon/roadmap-report.md`](../cri-roadmap-recon/roadmap-report.md) |
| IR status | **Ready for Independent Review** — this pack is **not** self-VERIFIED |
| Product code | **None** (Phase A restriction honored) |

---

## Pack contents

| File | Role |
|---|---|
| [`threat-model.md`](./threat-model.md) | ADV-P12 adversaries: malicious/encrypted/key/nested/oversized/malformed P12, password leakage, parser differentials |
| [`secret-safety-contract.md`](./secret-safety-contract.md) | **S1–S8** normative rules + ephemeral secret interface decision |
| [`bag-classification.md`](./bag-classification.md) | cert / shrouded key / key / CRL / secret / safeContents / unknown — refuse-first |
| [`adversarial-canary-plan.md`](./adversarial-canary-plan.md) | Local-only AC-P12-01…20 specs (fixtures deferred to Phase B) |
| [`architecture-decision.md`](./architecture-decision.md) | ADR: collector id, kinds, provenance, confidence, CBOM, registry future, Phase B gates |

---

## Decision summary (for IR skimming)

| Topic | Locked decision |
|---|---|
| Goal | Public-certificate extract from PKCS#12 (JKS under same secret contract) |
| `collectorId` | `pkcs12` (sibling of `certificates`, not CERT_EXT creep) |
| `collectionSourceKind` | `filesystem_pkcs12` (**≠** provenance `sourceKind`) |
| `observationKind` | `DIRECTLY_OBSERVED` for public cert bags |
| Private keys / passwords | Never emit; no logs/CLI/fixture passwords; zero-retention |
| Default auth | Empty-password-only; optional ephemeral provider is IR-open |
| Ambiguous bags | Whole-container refuse |
| Crisp cert+key mix | Partial public extract + key-bag refuse diagnostic |
| CBOM | per-evidence-only; CL-06 closed; no dependsOn/runtime invent |
| Assurance | No FIPS/hardware/CONFIRMED invent; holds unchanged |
| JWKS | Still queued — not this mission |

---

## Phase B readiness

**Ready for IR.** Not ready for coding until IR pass **and** coordinator Phase B grant.

### Explicit Phase B gate criteria

1. Separate Independent Review agent dispositions this pack (pass / pass-with-limitations).  
2. Coordinator assigns Phase B implementation.  
3. Implementer obeys S1–S8, bag doctrine, canaries, ADR D1–D10.  
4. Deliverables then include: parser pin, collector, Option A provenance, confidence band, registry + operator matrix + C1–C9/C6 cells, limitations honesty — **still no JWKS, no live cloud, no mutate, no hold clears, no verdict rewrites**.  
5. Implementation IR challenges secret-safety **before** coverage celebration.

### Still forbidden in Phase B without new grant

Live cloud/K8s · JWKS product · Model A/B merge · cert/key replacement · SoftHSM-as-hardware · CRI-00/Phase3/BENCH expansion · historical assurance verdict edits.

---

## Open decisions handed to IR

See ADR § “Open decisions for Independent Review” (**IR-O1…O5**): password-provider MVP scope, JKS sequencing, collection kind for JKS, parser pin, unknown-bag refuse strictness.

---

## Restrictions checklist (Phase A worker)

| Restriction | Honored |
|---|---|
| No parser implementation | Yes |
| No product collector / registry / matrix edits | Yes (docs pack only) |
| No JWKS | Yes |
| No live cloud | Yes |
| No FIPS/hardware claims | Yes |
| No cert/key replacement | Yes |
| No assurance expansion / verdict rewrite | Yes |
| Holds unchanged | Yes |
| No self-VERIFIED | Yes — pack marked ready for IR only |

---

*CRI-DISCOVERY-PKCS12-01 Phase A — contract pack for Independent Review.*
