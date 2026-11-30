#!/usr/bin/env bash
# Capture real demo/test output and render docs/media/assurance-demo.{mp4,gif}
# Docs/media only — does not change cryptographic behavior.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
OUT_DIR="${OUT_DIR:-$ROOT/docs/media}"
CAP="$ROOT/docs/media/.assurance-demo-capture"
mkdir -p "$CAP" "$OUT_DIR"

{
  echo "=== PQC Migrate 0.1.0 — Migration Intelligence & Assurance ==="
  echo "Synthetic fixtures only. Not FIPS / not third-party attestation."
  echo
  echo "\$ node -p \"require('./package.json').version\""
  node -p "require('./package.json').version"
  echo
  echo "\$ npm run demo:migration-readiness"
  npm run demo:migration-readiness 2>&1
  echo
  echo "\$ npm run demo:migration-assurance"
  npm run demo:migration-assurance 2>&1
  echo
  echo "\$ npm run test:assurance:p0-1"
  npm run test:assurance:p0-1 2>&1 | tail -30
  echo
  echo "\$ npm test"
  npm test 2>&1 | tail -25
  echo
  echo "=== Limitations ==="
  echo "- Local HMAC trust key under private/ is store-local (same-UID writer can replace)"
  echo "- SoftHSM ≠ physical HSM · mock KMS ≠ live cloud"
  echo "- Process-crash recovery demonstrated; power-loss not claimed"
  echo "- P0.1 symlink/commit fixes implemented; independent reverify is next"
} | tee "$CAP/transcript.txt"

python3 "$ROOT/scripts/render-terminal-demo.py" \
  --transcript "$CAP/transcript.txt" \
  --out-mp4 "$OUT_DIR/assurance-demo.mp4" \
  --out-gif "$OUT_DIR/assurance-demo.gif"

echo "Wrote $OUT_DIR/assurance-demo.mp4 and .gif"
