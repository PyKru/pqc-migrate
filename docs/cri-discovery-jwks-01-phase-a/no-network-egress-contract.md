# CRI-DISCOVERY-JWKS-01 Phase A — No-Network-Egress / No-Live-OIDC Contract

| Field | Value |
|---|---|
| Mission | `CRI-DISCOVERY-JWKS-01` Phase A |
| Status | **Normative** for Phase B JWKS discovery work |
| Baseline tip | `38ee7e3e571949b3af1753741b2d7e54b3cb3055` |
| Alignment | Local-first discovery; ADV-DISC-009 HOLD; roadmap acceptance: “no live OIDC fetch as default” |

---

## 1. Locked decision

**Default (and Phase B MVP) JWKS discovery is local-filesystem only.**

Phase B MUST NOT:

| Forbidden action | Rationale |
|---|---|
| HTTP(S) fetch of `jwks_uri` | Network egress + SSRF + IdP dependency |
| OIDC Discovery document follow (`.well-known/openid-configuration`) | Live OIDC; HOLD-adjacent privilege |
| Fetch `x5u` certificate URLs | Egress; defer to local `x5c` / path-local certs only |
| DNS / outbound probes “to validate” keys | Not inventory; expands attack surface |
| Cloud KMS / ACM / IAM list for JWKS | ADV-DISC-009 |
| Live Kubernetes API for OIDC/JWKS secrets | ADV-DISC-009; distinct from filesystem collectors |
| Reuse CVR OIDC remote JWKS client from discovery collect path | Separate product surface; host-mismatch tests there do **not** authorize discovery egress |

---

## 2. Allowed local behaviors

| Behavior | Allowed? |
|---|---|
| Read JWKS / JSON keyset files under scoped `filesystemRoots` | **Yes** |
| Record `x5u` / issuer URL **strings** found in file as metadata | **Yes** — string only, never dereference |
| Parse embedded `x5c` local certificate material per public-JWK contract | **Yes** (IR-O3 depth) |
| Operator-supplied **pre-fetched** JWKS bytes placed on local disk | **Yes** — still local FS; operator performed the fetch outside the collector |
| Unit-test doubles that simulate network | **Only** inside tests that assert the collector **does not** call them |

---

## 3. Enforcement expectations (Phase B)

1. Collector module and its helpers take **no** HTTP client dependency on the success path.  
2. Conformance / adversarial canaries include **AC-JWKS-12** (network stub / monkey-patch assert zero egress).  
3. Operator docs state explicitly: remote JWKS must be mirrored locally by the operator if inventory is required.  
4. Any future “optional remote JWKS” feature requires a **new coordinator grant** + HOLD/IR revisit — **not** smuggled under this Phase A/B mission.

---

## 4. Abuse-case responses

| Operator claim | Contract response |
|---|---|
| “Point the collector at our IdP `jwks_uri`.” | Out of scope; mirror to disk first |
| “OIDC discovery is just one GET.” | Forbidden in MVP; HOLD lane |
| “CVR already fetches JWKS with `jose`.” | CVR ≠ discovery collector; no cross-wiring without grant |
| “We need freshness.” | Operator refresh of local files; not collector polling |

---

## 5. Non-claims

- No claim that estates lack remote JWKS — only that **this collector** does not fetch them  
- Recording a URL string ≠ reachability proof  
- Local static inventory ≠ IdP rotation monitoring product  

---

*No-network contract. Threat refs: ADV-JWKS-07. Gate: architecture-decision.md D10–D11.*
