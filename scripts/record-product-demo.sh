#!/usr/bin/env bash
# Record narrated product demo (DOC-PROD-01) from real CLI output + edge-tts.
# Docs/media/video packaging only — does not change cryptographic behavior.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
export PATH="${HOME}/.local/bin:${PATH}"

if ! command -v ffmpeg >/dev/null; then
  echo "ffmpeg required" >&2
  exit 1
fi
if ! command -v edge-tts >/dev/null; then
  pip install --user edge-tts pillow >/dev/null
  export PATH="${HOME}/.local/bin:${PATH}"
fi

python3 "$ROOT/scripts/build-product-demo.py"
echo "Product demo artifacts under videos/product-demo/ and docs/media/product-demo-preview.gif"
