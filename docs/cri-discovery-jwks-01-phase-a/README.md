# CRI-DISCOVERY-JWKS-01 — Phase A Pack

**Threat model, public-JWK observation contract, private-JWK refusal, bounded JSON / no-network contracts, adversarial canaries, and architecture decisions — before any JWKS parser/collector/registry code.**

| Field | Value |
|---|---|
| Mission | `CRI-DISCOVERY-JWKS-01` Phase A |
| Repo baseline | Origin `krutik-shah/pqc-migrate` @ **`38ee7e3e571949b3af1753741b2d7e54b3cb3055`** |
| Prior gate | PKCS#12 dependency gate retained JWKS until PKCS#12 done; PKCS#12 Phase A/B **VERIFIED_WITH_LIMITATIONS**; L1/L2 closed; L3 process-local residual accepted (store pack `cri-discovery-pkcs12-01-l3-feasibility` — not mirrored in this tip) |
| Pattern | [`../cri-discovery-pkcs12-01-phase-a/`](../cri-discovery-pkcs12-01-phase-a/) |
| Blind spot | **BS-DISC-05** / COLLECT-03 rank #3 (static JWKS filesystem) |
| IR status | **VERIFIED_WITH_LIMITATIONS** — see [`independent-review.md`](./independent-review.md) |
| Product code | **None** (Phase A restriction honored) |

---

## Pack contents

| File | Role |
|---|---|
| [`threat-model.md`](./threat-model.md) | ADV-JWKS adversaries: private JWK leak, mixed keysets, oversized/malformed JSON, alg spoof, live OIDC/JWKS fetch |
| [`public-jwk-observation-contract.md`](./public-jwk-observation-contract.md) | Public-JWK-only observation: allowed `kty` + metadata fields |
| [`private-jwk-refusal.md`](./private-jwk-refusal.md) | Private JWK refusal including mixed public/private keysets |
| [`bounded-json-policy.md`](./bounded-json-policy.md) | Bounded JSON + resource-exhaustion policy |
| [`no-network-egress-contract.md`](./no-network-egress-contract.md) | No network egress / no live OIDC or `jwks_uri` fetch |
| [`adversarial-canary-plan.md`](./adversarial-canary-plan.md) | Local-only AC-JWKS-01…20 specs (fixtures deferred to Phase B) |
| [`architecture-decision.md`](./architecture-decision.md) | ADR: sibling boundary, registry/matrix/conformance, Phase B authorization gate |
| [`independent-review.md`](./independent-review.md) | Independent Review (VERIFIED_WITH_LIMITATIONS) |

---

## Decision summary (for IR skimming)

| Topic | Locked decision |
|---|---|
| Goal | Local-filesystem static JWKS / OIDC keyset inventory of **public** JWK material for alg/`kty` PQC exposure |
| `collectorId` | `jwks` (sibling of `certificates` / `pkcs12` — not CERT_EXT or PKCS creep) |
| `collectionSourceKind` | `filesystem_jwks` (**≠** provenance `sourceKind`) |
| `observationKind` | `DIRECTLY_OBSERVED` for public JWK members successfully classified |
| Private JWK | Never emit (`d`, RSA CRT params, `oct`/`k`, etc.); mixed keysets → public-only extract + refuse diagnostic when classification is crisp |
| Ambiguous / unknown private-looking material | Whole-file refuse |
| Network | **No** default egress; **no** live OIDC discovery; **no** `jwks_uri` / `x5u` fetch |
| Bounds | Hard caps on file bytes, keys array length, nesting, string length, decode expansion |
| CBOM | per-evidence-only; CL-06 closed; no dependsOn/runtime invent |
| Assurance | No FIPS/hardware/CONFIRMED invent; holds unchanged |
| PKCS#12 | Unchanged — no PKCS12 edits in this mission |
| Phase A acceptance | **≠** Phase B implementation authorization |

---

## Phase B readiness

**Ready for IR.** Not ready for coding until IR pass **and** separate coordinator Phase B grant.

### Explicit Phase B gate criteria

1. Separate Independent Review agent dispositions this pack (pass / pass-with-limitations).  
2. Coordinator assigns Phase B implementation (**separate grant** — Phase A acceptance alone is insufficient).  
3. Implementer obeys public-JWK contract, private-refusal, bounded JSON, no-network, canaries, ADR D1–D11.  
4. Deliverables then include: JSON/JWK parse pin, collector, Option A provenance, confidence band, registry + operator matrix + C1–C9/C6 cells, limitations honesty — **still no live OIDC, no private JWK extract, no PKCS12 changes, no Model A/B, no CL-06 reopen, no hold changes, no verdict rewrites**.  
5. Implementation IR challenges private-JWK non-emission and no-egress **before** coverage celebration.

### Still forbidden in Phase B without new grant

Live OIDC / remote JWKS fetch · private JWK inventory · PKCS#12/JKS changes · Model A/B merge · cert/key replacement · SoftHSM-as-hardware · CRI-00/Phase3/BENCH expansion · historical assurance verdict edits · CL-06 reopen.

---

## Open decisions handed to IR

See ADR § “Open decisions for Independent Review” (**IR-O1…O6**): `oct` key posture, partial vs whole-file refuse on mixed private members, `x5c` inventory depth, numeric budget pins, filename heuristics vs content sniff, relationship to CVR/`jose` OIDC fixtures.

---

## Restrictions checklist (Phase A worker)

| Restriction | Honored |
|---|---|
| No JWKS parser / collector | Yes |
| No product registry / matrix / conformance edits | Yes (docs pack only) |
| No live OIDC / network fetch | Yes |
| No private JWK extract | Yes |
| No PKCS12 changes | Yes |
| No Model A/B · no CL-06 · no hold changes · no verdict rewrites | Yes |
| No FIPS/hardware claims | Yes |
| No self-VERIFIED | Yes — pack marked ready for IR only |
| Stop after IR-ready pack | Yes — Phase B needs separate coordinator grant |

---

*CRI-DISCOVERY-JWKS-01 Phase A — contract pack for Independent Review.*
