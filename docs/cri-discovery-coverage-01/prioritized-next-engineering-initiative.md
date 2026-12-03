# CRI-DISCOVERY-COVERAGE-01 — Prioritized next engineering initiative

| Field | Value |
|---|---|
| Tip baseline | `2c8592db1db6be315ac9d6072fbf688021074dc8` |
| Mode | **Recommendation only** — do **not** implement in this mission |
| Count | **ONE** initiative |
| Holds | CRI-00 · Phase 3 · BENCH — **unchanged** |
| CL-06 | **CLOSED** — out of scope |
| Repo PR | **Deferred** until IR fills `independent-review.md` (docs-only mirror of this pack if needed) |
| Prior ENG (done) | Discovery Operator SoT Alignment (VG-DISC-01/02/03) — **landed** `#64` |

---

## Title

**Apache/httpd TLS Terminator Config Coverage (K3-04)** — extend discovery to declared Apache/`httpd` SSL directives under the same honesty contract as `tls-config` (nginx/HAProxy).

---

## Problem statement

On tip `2c8592d`, `tls-config` inventories **nginx** and **HAProxy** filesystem terminator policy (`ssl_protocols` / ciphers / cert path refs) with Option A provenance, `PARSED_FROM_CONFIGURATION`, and confidence band `tls-config-declared`. COLLECT-03 explicitly **deferred** Apache/`httpd` (`SSLEngine`, `SSLCertificateFile`, `SSLProtocol`, cipher directives) as K3-04 because pilot estates skewed nginx/HAProxy — not because Apache is out of cryptographic scope. Estates or operators that place TLS policy in Apache configs therefore experience a **vertical false negative**: no configuration asset, no declared protocol/cipher inventory, and no honest partial — simply silence. This is an engineering-reachable coverage gap, distinct from live K8s/cloud (HOLD), live tls-endpoint R1 (EXTERNAL), and closed SoT honesty work.

---

## Reproducible evidence

| Check | Tip observation |
|---|---|
| `discovery/collectors/tls-config.ts` + COLLECT-03 operator/contract | nginx/HAProxy only |
| `docs/cri-collect-03/known-limitations.md` K3-04 | Apache/`httpd` **Deferred** |
| `docs/cri-collect-03/collector-selection.md` | Apache ranked #4 “Fold later”; PKCS#12/JWKS deferred separately; live APIs rejected |
| `ls discovery/collectors/` | No apache/httpd module |
| `examples/**` TLS fixtures | nginx/HAProxy present; **no** `SSLEngine` / `SSLCertificateFile` fixtures |
| Registry / matrix | 8 collectors; cloud/live K8s reserved not implemented |
| SoT-01 | Operator docs aligned — does **not** claim Apache coverage |

Blind-spot / FN cross-refs: **BS-DISC-03**, **FN-01** · classification lane **ENG**.

---

## Acceptance criteria

1. Discovery emits configuration-declared observations for Apache/`httpd` TLS directives under scoped filesystem roots (protocols/ciphers/cert–key **path refs**), with `observationKind=PARSED_FROM_CONFIGURATION` and no private-key open.  
2. Implementation is either an extension of `tls-config` with explicit server-family profiles **or** a narrowly scoped sibling collector registered in `REGISTRY` + `REGISTERED_COLLECTOR_IDS` + conformance adapter — matrix and operator docs updated in the same change.  
3. Option A provenance overlay (or written C2 exemption) consistent with COLLECT-03 pattern; `collectionSourceKind` distinct from provenance `sourceKind`.  
4. Confidence uses a declared-config band (reuse `tls-config-declared` or add an explicit Apache-declared band) — ordinal only; no assurance elevation.  
5. Fixtures + unit/conformance tests: positive Apache configs; refusal of key material; path refs not opened; exotic/partial inputs honest (partial/failure ≠ fabricated complete).  
6. Non-claims locked: config ≠ negotiated handshake ≠ runtime; absence of directive ≠ proof unused; FS Apache ≠ live API; no CL-06 reopen; no Model A/B merge; holds untouched.  
7. Operator matrix / known-limitations updated; K3-04 disposition closed or narrowed with residual list.

---

## Test strategy

| Layer | Approach |
|---|---|
| Unit | Parse representative `httpd`/`apache2` SSL stanzas; assert observation ids stable; key path not read |
| Conformance | Adapter for new/extended id: C1–C9 per matrix cells; C6 secret canaries; C7 oversized honesty |
| Regression | Existing nginx/HAProxy `tls-config` + COLLECT-02/05 suites remain green |
| Doc lock | Operator matrix ⊇ registry; K3-04 no longer silently “Deferred” without residual note |
| Negative | Must **not** invent dependsOn onto `certificates` from path refs alone (COLLECT-05 relationship honesty) |

---

## Non-goals

- Live Kubernetes API or cloud ACM/LB/KMS collectors  
- Live `tls-endpoint` R1 verification  
- PKCS#12 / JKS / JWKS collectors (separate ENG† missions)  
- Opening cert/key path refs or emitting X.509 from config alone  
- Durable Model B store or Model A/B merge  
- CL-06 / COLLECT-05 product changes  
- CRI-00 / Phase 3 / BENCH disposition or expansion  
- Production orchestration / cert mutate  
- Historical verdict rewrites  
- Claiming production accuracy or certification  

---

## Dependencies / authorization

| Item | Requirement |
|---|---|
| Baseline tip | Branch from `main` at/after `2c8592d` |
| Authorization | **New collector / vertical-extension mission grant** under normal engineering PR policy — **no** CRI-00, Phase 3, or BENCH grant required for local FS Apache config parse |
| External deps | None (local fixtures) |
| Sequencing | After IR of this coverage pack; one-at-a-time per preferences; **do not** start from this recommendation alone without coordinator assignment |
| Secret safety | Same bar as COLLECT-03: refuse private key PEM; path strings only |
| Implementer | Future engineering worker — **this coverage mission does not implement** |

---

## Posture after initiative (projected)

Closing K3-04 reduces declared-TLS false negatives on Apache estates and keeps honesty locks intact. It does **not** clear EXT-R1, live cloud/K8s, PKCS#12, or holds. Next ranking after land remains grant-gated or hygiene — not automatic promotion of HOLD/EXT items.

---

## Explicitly rejected as *the* next initiative

| Candidate | Why not selected |
|---|---|
| Discovery Operator SoT Alignment | **Already done** on tip |
| Live tls-endpoint R1 | **EXT** |
| Live cloud / K8s API | **HOLD** |
| PKCS#12 first | Secret-risk ENG† — defer behind Apache or dedicated threat-model |
| JWKS | Lower PQC edge pressure |
| COLLECT-05 H1 hygiene | L severity; not coverage |
| CL-06 reopen | **CLOSED** |
| PQM CONTRACTS path | Real ENG drift but **out of discovery coverage** scope for this pack |
