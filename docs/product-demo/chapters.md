# Product demo chapters (DOC-PROD-01)

**Title:** CRI — Cryptographic Resilience Intelligence · usable engines demo (`pqc-migrate` 0.1.0)  
**Target runtime:** 15–30 minutes  
**Scope:** CRI vision + executable features only + CRI-RI research→exposure→decisions (runnable labs)  
**Status:** Remediation tip for IR re-run — **not** self-approved  

Chapter titles below **match** `narration-chapters.json` / SRT exactly.

| Ch | Title | Subtitle | Commands / visuals |
|----|-------|----------|---------------------|
| 00 | CRI platform vision | Cryptographic Resilience Intelligence — vision ≠ available | Title card |
| 01 | CRI-RI inside CRI | Cryptographic Research Intelligence · pqc-migrate engines | Hierarchy card |
| 02 | Why resilience matters | HNDL · ten-domain lifecycle · status classes | Matrix narration |
| 03 | Install and version pin | npm ci · pqc-migrate 0.1.0 | `npm run pqc -- --version` |
| 04 | Discover the sample estate | Domain 1 — discovery / inventory (implemented, local) | `discover --path ./examples/sample-estate` |
| 05 | Assess migration priority | Domains 5–6 — posture and readiness signals (partial / implemented) | `assess` |
| 06 | Plan and HTML report | Domain 8 — migration planning (implemented; fleet execution unauthorized) | `plan` · `report --format html` |
| 07 | CBOM and discovery engine | CycloneDX 1.6 normalize · local-first limits | `cbom export/validate` · `demo:discovery` |
| 08 | Research intelligence to exposure to decisions | CRI-RI lab path · domains 2–4 → resilience choices | `demo:intelligence` (+ assess grounding) |
| 09 | Migration readiness (26/26) | Domain 6 — quantum / migration readiness (synthetic implemented) | `demo:migration-readiness` |
| 10 | Assurance fail-closed (5/5) | Domain 9 — evidence provenance and assurance | `demo:migration-assurance` |
| 11 | P0.1 containment (19/19) | Symlink escape · durable-commit fail-closed | `test:assurance:p0-1` |
| 12 | Honesty close and EXTERNAL_HOLD | CRI-00 hold · suite green ≠ CRI complete | `npm test` (tail) |
| 13 | Try it locally | Reproduce · design-partner next (human) | CTA |
| 14 | Reproduction checklist (spoken) | Operator verification · no new claims | Spoken checklist |
| 15 | Limitations you must carry | LIMITATIONS.md tracks · depth residuals EXTERNAL | LIMITATIONS |

## Explicit exclusions

- Live TLS endpoint probing / unauthorized network scanning  
- SoftHSM or cloud-KMS as “complete” custody  
- Orchestrate framed as fleet production orchestration  
- Inventing CRI-00 completion, Phase 3 unconstrained product, BENCH seals, certs, enterprise readiness  
- Narrating vision domains as if implemented  

## Related files

- Narration (full text, all chapters): [`narration.md`](./narration.md)  
- Machine chapter source: [`narration-chapters.json`](./narration-chapters.json)  
- Reproduction: [`reproduction.md`](./reproduction.md)  
- Recording: [`../../scripts/record-product-demo.sh`](../../scripts/record-product-demo.sh)  
- Video: [`../../videos/product-demo/`](../../videos/product-demo/)  
