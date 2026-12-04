# Discovery known limitations

Accuracy hardening Independent Review (`DISC-ACCURACY-IR`) closed **PASS_WITH_LIMITATIONS** — tip disposition [`accuracy-hardening-independent-review-disposition.md`](./accuracy-hardening-independent-review-disposition.md). Limitations below (incl. L-DISC-IR-*) **travel** with any accuracy citation. **Not** production accuracy.

| Limitation | Detail |
|------------|--------|
| Synthetic lab ≠ enterprise | `examples/discovery-lab` is labeled synthetic |
| Source patterns | Narrow JS/TS/Python/Go/Java heuristics — not universal SAST (L-DISC-IR-04: no AST/reachability) |
| Dependencies inferred | Manifest presence ≠ runtime use |
| SSH config ≠ session | Declared algorithms only |
| No live cloud / live K8s API collectors | Load balancers / ACM / **live** Kubernetes API inventory not implemented (ADV-DISC-009). Distinct from filesystem `kubernetes-tls` (Secret YAML on disk — implemented, COLLECT-02), `tls-config` (nginx/HAProxy declared terminator config — COLLECT-03), and `apache-tls` (Apache/`httpd` SSL config — CRI-DISCOVERY-APACHE-TLS-01). Do not equate “no live K8s API” with “no K8s Secret filesystem collector.” |
| Apache Include exotic forms | `apache-tls` resolves bounded `Include`/`IncludeOptional` only; shell/env/`..` escapes refused; deep/exotic maps may yield honest partial — not complete httpd dump equivalence |
| Precision/recall | Corpus v1 floor only (L-DISC-IR-05); no production accuracy claim |
| TLS advertise vs negotiate | Probe observes negotiated/accepted suites under budget — not full server capability matrix; probe-accepted flagged non-advertisement (L-DISC-IR-01 residual class) |
| TLS 1.3 KEX group | Node inventory probe does not expose selected named group; KEX may remain unknown while cert PK is recorded |
| Confidence bands | Ordinal honesty scores from evidence class — not calibrated probabilities or production accuracy (L-DISC-IR-02) |
| OpenSSL dependency | Cert signature extract uses host `openssl`; fail-closed omit when absent (L-DISC-IR-06) |
| KeyUsage coarseness | Empty `keyUsage` defaults roles coarsely (L-DISC-IR-07) |
| OpenSSL OQS | Not required for discovery engine |
| Independent attestation | Inventory JSON is local evidence, not third-party attestation |
| Shared provenance overlay (CRI-COLLECT-01) | Optional `sharedProvenance` on certificate evidence is a local/harness pointer (`locally_reproducible`) — **not** certification; **not** a substitute for INV-CUST CONFIRMED gating |
| Collection vs provenance sourceKind | `collectionSourceKind` (e.g. `filesystem_x509`) ≠ `EvidenceProvenance.sourceKind` (e.g. `automated_harness`) — do not conflate |
| PKCS#12 empty-password MVP | `pkcs12` extracts public certBags from empty-password `.p12`/`.pfx` only; non-empty password → honest `PASSWORD_REQUIRED`; private-key/secret/unknown bags refused (IR-O5); JKS / password provider deferred; not a complete truststore audit |
| PKCS#12 parser pin | Single path `pkijs@4.0.1` + `asn1js@4.1.0` (+ Node `X509Certificate` on certBag DER only). Dual-parser / openssl CLI / `tls.createSecureContext` PFX inventory forbidden |
| PKCS#12 pkijs heap wipe (S6 residual) | Product wipes the empty-password `Uint8Array` and drops the raw container `Buffer` after each file attempt. It does **not** claim to scrub `pkijs.PFX` / AuthSafe internal decrypted state after `parseInternalValues`. Key/shrouded bag octets are OID-classified without bagValue decode and are never copied into observations, CBOM, diagnostics, or failure messages (adversarial canaries). Process-local library heap residual remains an accepted limitation — not a memory-zeroization guarantee. |
| JWKS public-only MVP | `jwks` inventories public JWK parameters from local `.jwks`/`.json` after content classification; private/`oct` refused; mixed partial when crisp; ambiguity → whole-file refuse. Not a live IdP inventory. |
| JWKS no network / no live OIDC | Collector never fetches `jwks_uri` / `x5u` / OIDC Discovery; operators must mirror remote keysets to disk. Recording a URL string ≠ reachability. |
| JWKS parse pin | Single bounded recursive-descent path in `discovery/collectors/jwks-parse.ts`. No dual-parser merge; no `jose` remote client on discovery success path. |
| JWKS IR-O4 budgets | Hard caps: file 2_000_000 (or lower scope), keys 256, nest 16, string 65_536 UTF-8, decode 4_000_000, nodes 50_000, wall-time 2_000 ms → typed whole-file refuse. Within-cap local DoS residual remains an accepted limitation. |
| JWKS product IR | Phase B implementation landed under gate grant; **product Independent Review** still required before coverage celebration / VERIFIED. |

Incomplete requirements for broader enterprise discovery are explicitly deferred to the roadmap.

Operator guide (certificates vertical): [`certificates-collect-01-operator.md`](./certificates-collect-01-operator.md).
