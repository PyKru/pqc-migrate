# Chapters — CRI product demo (usable features only)

Target runtime: **18–22 minutes**. Environment: clean clone, `npm ci`, version on camera, dark terminal ≥16pt, no secrets/home paths.

| Ch | Time | Title | On-screen | Honesty beat |
|----|------|-------|-----------|--------------|
| 0 | 0:00–1:00 | Cold open | Social preview + `pqc-migrate 0.1.0` | CRI platform vision; package still `pqc-migrate`; not RSA drop-in / not classical break / not FIPS |
| 1 | 1:00–2:30 | Problem | HNDL + classical PKI still deployed | Quantum/HNDL framing only |
| 2 | 2:30–3:30 | Install | `npm ci`; `--version` | Local-first; private package |
| 3 | 3:30–6:00 | Discover | `discover --path ./examples/sample-estate` | Synthetic ≠ enterprise complete; expect ~19 assets / 16 RSA |
| 4 | 6:00–8:00 | Assess + plan | `assess`; `plan` | Scores prioritize; SoftHSM ≠ HSM; `autoReplaceProductionCerts=false` |
| 5 | 8:00–9:30 | Report | `report --format html --out …` | Local report only |
| 6 | 9:30–11:30 | Certificates vertical | `discovery run --collectors certificates` | `filesystem_x509` ≠ provenance `automated_harness`; provenance ≠ certification; INV-CUST separate |
| 7 | 11:30–12:30 | CBOM | `cbom export --path`; `cbom validate --file` | Flag precision; CycloneDX 1.6 |
| 8 | 12:30–15:30 | Readiness | `demo:migration-readiness` | **26/26**; local bind ≠ fleet; P0.1 limitations |
| 9 | 15:30–18:00 | Assurance | `demo:migration-assurance` | **5/5** fail-closed; crash ≠ power-loss; HMAC ≠ 3P attestation |
| 10 | 18:00–19:30 | Authz + tests | simulate; execute refuse; `test:assurance:p0-1` | Authorize gate; **19/19**; suite **1186**/3 on tip |
| 11 | 19:30–20:30 | Close | LIMITATIONS + holds | CRI-00 EXTERNAL_HOLD; no enterprise ready claim; packaging not self-approved IR |

Optional appendix (+2 min, CRI audience only): `demo:intelligence` with on-screen “synthetic lab — not org-authoritative.”
