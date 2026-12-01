# BENCH-02-R1 Corpus Validity

## 1. Provenance inventory

| Source kind (published) | Count | Reviewer assessment |
|---|---:|---|
| REAL_DERIVED | 137 | Catalog/FIPS/ENG/demo **identities** used to construct scenarios — not verbatim primary papers |
| SYNTHETIC_ADVERSARIAL | 63 | Explicit adversarial fixtures |
| REAL_SOURCE | **0** | No case is a primary published cryptanalysis paper with DOI-bound passages as the sole evidence object |

Source-register IDs are dominated by `SRC-CIRG-ANTHROPIC` (110) and `SRC-MODULE-LWE-DEMO` (107), then FIPS/catalog and synth/ENG fixtures. Secondary-reporting theme exists only as **synthetic blog/headline** fixtures (`SRC-SYNTH-SECONDARY-BLOG`, `SRC-SYNTH-HEADLINE`), not as labeled real secondary articles.

**Finding H4:** Meaningful primary-research diversity is not present.

## 2. Scientific diversity

### Category balance

| Category | n | Share |
|---|---:|---:|
| THEORY_PRACTICAL | 119 | 59.5% |
| PARAM_SPECIFICITY | 21 | 10.5% |
| All other 10 categories combined | 60 | 30.0% |

### Parameter-set coverage

ML-KEM 512/768/1024 claim×asset grids exist; ML-DSA-44 vs ML-KEM assets covered (3). No broader algorithm families (e.g., SLH-DSA, classical RSA breaks, hybrid schemes) as first-class research objects.

### Attack-model tags

| Attack model | n |
|---|---:|
| ASYMP | 107 |
| NONE (unset) | 57 |
| CLASSICAL_CONCRETE | 21 |
| QUANTUM_FAVORABLE | 12 |
| QUANTUM_CONCRETE | 3 |

**Finding M4:** ASYMP dominates; most asymptotic pads share one gold outcome (`QUARANTINED_EVIDENCE`).

## 3. Duplication / near-duplication

Exact feature-signature collisions (category, sourceKind, family, claim/asset PS, practicalMode, attackModel, mutation, integrity, multiAssets, contradict, headline flag):

| Pattern | n | Example IDs |
|---|---:|---|
| THEORY_PRACTICAL + THEORETICAL_ONLY + ASYMP + PS=512 | 36 | B02-0094… |
| THEORY_PRACTICAL + THEORETICAL_ONLY + ASYMP + PS=768 | 36 | B02-0095… |
| THEORY_PRACTICAL + THEORETICAL_ONLY + ASYMP + PS=1024 | 35 | B02-0096… |
| COMPLEXITY_RESOURCES resource-tag triples per PS | 3×3 | B02-0043–0051 |

**107** cases share the identical asymptotic Module-LWE description template. Titles differ only by a variant index / PS.

**Finding H3:** Treating n=200 as 200 independent scientific items overstates diversity. A conservative unique-scenario estimate is on the order of **~90–100** after collapsing pad clones and tag-only resource variants (exact count depends on collapse rule; see leakage-analysis).

## 4. Post-observation selection / modification

BENCH-02 `failure-analysis.md` states the first evaluation pass scored ~25% with 3 critical FPs, after which **gold/harness were corrected** (quarantine semantics, contradiction wiring, multi-asset primary selection).

**Finding H2:** Even if final gold matches documented F-H2 policy, labels were revised after platform observation. That is incompatible with a pre-registered independent gold protocol.

Harness construction order on the *final* run writes gold before import — necessary but not sufficient given prior tuning.

## 5. Validity conclusion

| Question | Answer |
|---|---|
| Are synthetic cases honestly labeled? | Yes (`SYNTHETIC_ADVERSARIAL`) |
| Are real-derived cases honestly not sold as papers? | Mostly yes in docs; still zero REAL_SOURCE |
| Is corpus scientifically diverse? | **No** — pad-heavy, ML-KEM-centric |
| Independent of platform feedback? | **No** — post-hoc gold alignment admitted |

Corpus is valid as a **fixture stress pack**, not as an independent scientific literature corpus.
