# Reproduce / re-record

## Operator reproduce (no video)

Follow [`../end-to-end-walkthrough.md`](../end-to-end-walkthrough.md) and compare to [`expected-outputs.md`](./expected-outputs.md).

```bash
git checkout d5a04f9927f7f9f3e4714d83587144ebfe23d206   # or later tip; re-capture counts
npm ci
# then walkthrough commands
```

Restore evidence churn after demos/tests:

```bash
git checkout -- docs/evidence/
```

## Re-record narrated MP4 (optional later)

Tooling on many hosts: `ffmpeg`, `edge-tts` (pip), existing builder:

```bash
export PATH="$HOME/.local/bin:$PATH"
# Prefer updating docs/product-demo narration to tip counts first, then:
bash scripts/record-product-demo.sh
```

CRI-DOCS-01-specific chapters/narration in this folder may be fed into a future recorder; until then **STATUS remains NOT RECORDED** for a new tip-aligned cut.

## Honesty when publishing video

- Pin version + tip SHA on screen  
- Say synthetic lab  
- Do not self-claim Independent Review PASS  
- Refresh suite/readiness/assurance numbers from a fresh probe
