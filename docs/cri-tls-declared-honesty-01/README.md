# CRI-TLS-DECLARED-HONESTY-01 — R6 TLS declared-config honesty

| Field | Value |
|---|---|
| Mission | Lock `tls-config` / `apache-tls` / `kubernetes-tls` as filesystem declared-config only |
| Test | `npm run test:tls-declared-honesty` |
| Collectors | nginx/HAProxy config · Apache/`httpd` SSL · filesystem `kubernetes.io/tls` Secrets |

## Locks

- `observationKind=PARSED_FROM_CONFIGURATION` (never `DIRECTLY_OBSERVED`)
- Shared notes: `TLS_DECLARED_CONFIG_ONLY_NOTE`, `TLS_PATH_REFS_NOT_OPENED_NOTE`, `TLS_FILESYSTEM_K8S_ONLY_NOTE`
- Metadata: `declaredConfigOnly=true` · `negotiatedTlsAsserted=false` · `liveK8sApiAsserted=false` · `certOrKeyPathsOpened=false`
- Plan/reassess honesty banner: `DISCOVERY_HONESTY_BANNERS.tlsDeclared`
- Invent assert: negotiated handshake / live K8s API / opened private keys / hardware HSM / `DIRECTLY_OBSERVED`
- Occurrence-local negation includes `never` / `without` / hyphenated `not-` (**L-TLS-ALT-NEGATION-VOCAB**)
- Residual positive paraphrases locked (**L-TLS-VOCAB-GAPS**: `TLS was negotiated`, `live K8s API`, `opened the certificate file`)
- Near-miss positives locked (**L-TLS-VOCAB-NEARMISS**: `TLS has been negotiated`, `opened a certificate file`, `opened the cert file`)
- Cert-file invent is article-optional (`opened certificate file`, `opened a cert file`) — **L-TLS-CERT-ARTICLE-REGRESS** / **L-TLS-A-CERT-NEARMISS**
- Next-layer near-miss locked (**L-TLS-VOCAB-NEARMISS-2**: successfully negotiated · our/an · reverse `was opened` · `certs`)
- Near-miss-3 locked (**L-TLS-VOCAB-NEARMISS-3**: `opened my/their certificate file` · `TLS successfully negotiated` · `TLS was fully negotiated`)
- Near-miss-4 locked (**L-TLS-VOCAB-NEARMISS-4**: `opened your/its/his/her certificate file` · `TLS negotiation succeeded|completed` · `TLS handshake succeeded|completed(+successfully)`)
- Near-miss-5 locked (**L-TLS-VOCAB-NEARMISS-5**: `TLS negotiation/handshake has succeeded|completed` · `handshake successfully completed` · `negotiation/handshake finished` · `opened ones/yours/this/that certificate file`)
- Near-miss-6 locked (**L-TLS-VOCAB-NEARMISS-6**: truncated `TLS negotiation succeed` · `handshake/negotiation has|was finished(+successfully)` · `opened these/those certificate file`)
- Near-miss-7 locked (**L-TLS-VOCAB-NEARMISS-7**: `TLS negotiation/handshake succeeds` · `did finish` / `got finished` · plural `certificate/cert files`)
- Near-miss-8 locked (**L-TLS-VOCAB-NEARMISS-8**: `does succeed|finish` · `has got finished` · plural `certificates files`)
- Near-miss-9 locked (**L-TLS-VOCAB-NEARMISS-9**: `TLS negotiation|handshake will succeed|finish`)
- Near-miss-10 locked (**L-TLS-VOCAB-NEARMISS-10**: `TLS negotiation|handshake is going to succeed|finish` · `shall succeed|finish`)
- Near-miss-11 locked (**L-TLS-VOCAB-NEARMISS-11**: `remains successful` · `is about to succeed` · `must succeed` · `will complete`)
- Near-miss-12 locked (**L-TLS-VOCAB-NEARMISS-12**: `becomes|stays successful` · `is sure to succeed` · `is guaranteed to succeed` · `will have succeeded`)
- Near-miss-13 locked (**L-TLS-VOCAB-NEARMISS-13**: `turns into|will remain|proves|must be successful` · `is bound to succeed` · `is certain to succeed` · `shall have succeeded`)
- Near-miss-14 locked (**L-TLS-VOCAB-NEARMISS-14**: `ends up|proves to be|will stay|is sure to be successful` · `is destined to succeed` · `is expected to succeed` · `must have succeeded`)
- Near-miss-15 locked (**L-TLS-VOCAB-NEARMISS-15**: `comes out|turns out|finishes as|shall stay successful` · `is poised to succeed` · `is primed to succeed` · `ought to have succeeded`)
- **L-TLS-ASSERT-SOFT-OMIT** — empty / collector-only assert fails closed; probe requires invent metadata locks explicitly false

## Non-claims

Does **not** enable live Kubernetes/cloud APIs, tls-endpoint handshakes by default, remotes, JWKS/PKCS12 reopen, ADR 0002 dual-inventory merge, or estate completeness.
