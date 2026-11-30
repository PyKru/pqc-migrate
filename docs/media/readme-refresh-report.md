# README refresh & demo update — report

**Commit baseline before refresh:** `38091df`  
**Package:** `0.1.0` (unchanged)  
**Scope:** documentation + demo media/scripts only — no production crypto/API/dependency changes

## README sections added or revised

- Project introduction (quantum threat, HNDL, responsible RSA language)
- Vision / positioning table (implemented vs roadmap)
- Demo section near top (assurance GIF + estate walkthrough)
- Architecture (PNG + Mermaid reflecting assurance stack)
- Implemented capabilities (PQC, interop, assurance, CBOM, demos)
- Security model & trust-key limitation
- Testing table with executed counts
- Quick start, layout, roadmap, contributing

## Demo video status

| Asset | Location | Notes |
|-------|----------|-------|
| Assurance capture | `docs/media/assurance-demo.mp4` / `.gif` | Generated from real CLI transcript via `scripts/record-assurance-demo-capture.sh` |
| Recording guide | `docs/media/assurance-demo-recording.md` | Storyline + checklist; GitHub user-attachments upload optional for narrated MP4 |
| Design-partner estate video | Existing `design-partner-demo.*` + user-attachments URL | Kept as discovery/plan walkthrough; not the assurance storyline |

## Commands executed (exact)

| Command | Outcome |
|---------|---------|
| `npm run demo:migration-readiness` | exit 0 · **22/22** |
| `npm run demo:migration-assurance` | exit 0 · **5/5** |
| `npm run test:assurance:p0-1` | exit 0 · **19/19** |
| `npm test` | exit 0 · **243/243** |
| `node -p "require('./package.json').version"` | `0.1.0` |
| `npm run pqc -- --version` | `pqc-migrate 0.1.0` |

## Claims verified / excluded

See [`readme-claim-verification.md`](./readme-claim-verification.md).

Intentionally excluded: FIPS, RSA cracked, OQS PQ default execution, independent hybrid multi-provider stack as proven, production orchestration, independent P0.1 closure, fake adoption badges.

## Files changed

- `README.md`
- `docs/media/assurance-demo.mp4`
- `docs/media/assurance-demo.gif`
- `docs/media/assurance-demo-recording.md`
- `docs/media/readme-claim-verification.md`
- `docs/media/readme-refresh-report.md`
- `docs/media/README.md`
- `scripts/record-assurance-demo-capture.sh`
- `scripts/render-terminal-demo.py`
