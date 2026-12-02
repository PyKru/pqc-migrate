# PQC Migrate — Assurance demo recording guide

**Proposed title:** PQC Migrate 0.1.0 — Migration Intelligence & Assurance Demo  
**Proposed description:** Vendor-neutral discover → hybrid/PQC transition → policy fail-closed → operation-bound evidence → process-crash rollback → independent verification. Synthetic fixtures only. Not FIPS certification or third-party attestation.

**Status:** Reproducible script + in-repo terminal capture (`assurance-demo.mp4` / `.gif`) generated from **real** command output. GitHub `user-attachments` embed for the longer design-partner estate walkthrough remains valid for discovery/plan; this asset covers the assurance storyline.

---

## Storyline (must match README)

| # | Stage | Command / action | Show |
|---|-------|------------------|------|
| 1 | Problem | Narration / slide | HNDL + classical PKI risk — **not** “RSA cracked” |
| 2 | Positioning | — | Vendor-neutral intelligence + assurance |
| 3 | Architecture | Mermaid / diagram | Discovery → policy → hybrid/PQ → evidence → verify → recover |
| 4 | Inventory / CBOM | `npm run pqc -- discover --path ./examples/sample-estate` | Synthetic estate |
| 5 | Readiness demo | `npm run demo:migration-readiness` | **22/22** areas pass |
| 6 | Assurance happy path | `npm run demo:migration-assurance` | evidence + `verification_true` |
| 7 | Downgrade reject | same demo step | RSA fallback refused |
| 8 | Provider outage | same | fail-closed, no weaker classical |
| 9 | Process-crash rollback | same | exit 77 → rolled-back |
| 10 | Independent verify | same | post-crash verify |
| 11 | Security suites | `npm run test:assurance:p0-1` | symlink + torn commit |
| 12 | Full suite | `npm test` | **243** green |
| 13 | Limitations | slide | Trust-key boundary; SoftHSM ≠ HSM; not FIPS; orchestration gap |

## Recording checklist

- [ ] `cd` to clean clone; `npm ci`; confirm version `0.1.0`
- [ ] Terminal font ≥16pt; dark theme; 1280×720 or 1920×1080
- [ ] No secrets, home paths with usernames, or API keys on screen
- [ ] Show **failures** (downgrade / outage) as well as success
- [ ] Label synthetic data verbally and on-screen
- [ ] Do not claim production readiness / unqualified P0.1 PASS / production orchestration (P0.1 IR is PASS_WITH_LIMITATIONS only)
- [ ] Export MP4 (H.264) + optional GIF; place under `docs/media/`
- [ ] If uploading to GitHub `user-attachments`, update README embed URL
- [ ] Keep design-partner estate video linked as discovery walkthrough

## Reproduce capture locally

```bash
npm ci
bash scripts/record-assurance-demo-capture.sh
# writes docs/media/assurance-demo.mp4 and .gif from real CLI output
```

## Honesty slides (required)

1. SoftHSM ≠ physical HSM  
2. Mock / LocalStack ≠ production cloud  
3. Local HMAC trust receipts ≠ third-party attestation  
4. Process-crash tests ≠ power-loss certification  
5. Synthetic estates ≠ real enterprise deployment  
