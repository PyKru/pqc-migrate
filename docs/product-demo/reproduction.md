# Reproduce the product demo (DOC-PROD-01)

## Prerequisites

- Node.js `^20.19.0 || ^22.13.0 || >=24`
- npm, git, ffmpeg
- Optional for re-recording narration: `pip install edge-tts pillow`
- Working tree at a tip that includes this doc pack

## Install

```bash
git clone <this-repo>
cd pqc-migrate
npm ci
npm run pqc -- --version   # expect: pqc-migrate 0.1.0
```

## Chapter commands (approved scope)

```bash
# 03 Discover
npm run pqc -- discover --path ./examples/sample-estate

# 04 Assess
npm run pqc -- assess --path ./examples/sample-estate

# 05 Plan + report
npm run pqc -- plan --path ./examples/sample-estate
npm run pqc -- report --path ./examples/sample-estate --format html --out /tmp/pqc-report.html

# 08 CRI-RI research → exposure (synthetic)
npm run demo:intelligence

# 06 CBOM + discovery engine
npm run pqc -- cbom export --path ./examples/sample-estate --out /tmp/pqc-cbom.json
npm run pqc -- cbom validate --file /tmp/pqc-cbom.json
npm run demo:discovery

# 07 Readiness
npm run demo:migration-readiness

# 08 Assurance
npm run demo:migration-assurance

# 09 P0.1
npm run test:assurance:p0-1

# 10 Suite summary (optional; long)
npm test
```

## Re-record video

```bash
bash scripts/record-product-demo.sh
# writes videos/product-demo/pqc-migrate-product-demo.mp4
#         videos/product-demo/pqc-migrate-product-demo.srt
#         videos/product-demo/thumbnail.jpg
#         videos/product-demo/PRODUCT-DEMO-DURATION.txt
# and a short GIF preview under docs/media/product-demo-preview.gif
```

If the MP4 exceeds practical git size, keep the pointer file `videos/product-demo/VIDEO.md` and host the binary via the release/attachment path noted there. Docs and README must still link the playable artifact.

## Expected tip outcomes (capture host)

| Check | Expected |
|-------|----------|
| Version | `0.1.0` |
| Readiness | **26/26** pass |
| Assurance | **5/5** PASS |
| P0.1 | **19/19** |
| Full suite | **856** passed / **3** skipped (may grow; re-measure before claiming) |

## Honesty (required on every reproduction)

- CRI = Cryptographic Resilience Intelligence (platform); CRI-RI = Cryptographic Research Intelligence (capability inside CRI)
- Vision ≠ available; ten-domain matrix status classes bind speech
- CRI-00 EXTERNAL_HOLD; no inventing Phase 3/BENCH/certs/enterprise readiness

- SoftHSM ≠ physical HSM  
- cloud-kms-mock ≠ live cloud  
- KATs ≠ FIPS 140-3  
- Synthetic ≠ production  
- HMAC receipts ≠ third-party attestation  
- Process-crash ≠ power-loss certification  
- P0.1 IR = PASS_WITH_LIMITATIONS only  
- No unauthorized network scanning  
- No auto production cert/key replace  
- This packaging is **not** self-approved independent review  
