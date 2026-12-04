# CRI-DISCOVERY-PKCS12-01 — Phase B Implementation Pack

| Field | Value |
|---|---|
| Mission | `CRI-DISCOVERY-PKCS12-01` Phase B |
| Baseline | `origin/main` tip `b51c13b550bb373910a3f80a678c6d143dc9f2a7` |
| Grant | Project store Phase B authorization gate — **ISSUED** |
| Phase A pack | [`../cri-discovery-pkcs12-01-phase-a/`](../cri-discovery-pkcs12-01-phase-a/) |
| Status | **IR VERIFIED_WITH_LIMITATIONS** — see [`independent-review.md`](./independent-review.md) |
| Product tip reviewed | `aa3e6787be99b59b18d0d83cea30ba74d2253345` |

## Deliverables

| Doc | Role |
|---|---|
| [`operator-guide.md`](./operator-guide.md) | Operator matrix / honesty / pin / budgets |
| [`implementation-report.md`](./implementation-report.md) | Tip SHA, surfaces, test evidence for IR |
| [`independent-review.md`](./independent-review.md) | Phase B Independent Review (VERIFIED_WITH_LIMITATIONS) |

## Frozen contract (summary)

- `collectorId=pkcs12`, `collectionSourceKind=filesystem_pkcs12`, `observationKind=DIRECTLY_OBSERVED`
- Empty-password-only MVP (IR-O1); PKCS#12-only (IR-O2 JKS deferred)
- Parser pin: `pkijs@4.0.1` + `asn1js@4.1.0` exact; Node `X509Certificate` on certBag DER only
- Unknown bag → whole-container refuse (IR-O5); L1 bag table editorial fixed in Phase A pack
- Canaries AC-P12-* + binary/base64 markers in C6 surfaces

## Explicit non-goals

JWKS · live cloud/OIDC · Model A/B merge · assurance expansion · hold changes · historical verdict rewrites · auto key/cert replacement · JKS in this PR · `Pkcs12SecretProvider`
