#!/usr/bin/env bash
# Release provenance helper — records commit, lockfile hash, and optional sig path.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${1:-$ROOT/docs/evidence/provenance-latest.json}"
COMMIT="$(git -C "$ROOT" rev-parse HEAD)"
LOCK_HASH="$(shasum -a 256 "$ROOT/package-lock.json" | awk '{print $1}')"
mkdir -p "$(dirname "$OUT")"
cat >"$OUT" <<EOF
{
  "createdAt": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "commit": "$COMMIT",
  "packageLockSha256": "$LOCK_HASH",
  "version": "$(node -p "require('$ROOT/package.json').version")",
  "note": "Attach detached signature beside this file for signed releases."
}
EOF
echo "Wrote $OUT"
