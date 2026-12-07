#!/usr/bin/env bash
# (9.14.1, owner: "Go ahead with the wrapping"; docs/PLAN_GPU_LIGHT.md part two) Copies the game itself into app/www for the
# Capacitor wrapper: index.html, the web manifest, css, js and assets. Never docs, tools or the owner's source pictures.
# Run from anywhere: bash tools/app/build_www.sh   (then, in app/: npx cap sync)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
OUT="$ROOT/app/www"
rm -rf "$OUT"; mkdir -p "$OUT"
cp "$ROOT/index.html" "$ROOT/manifest.webmanifest" "$OUT/"
cp -R "$ROOT/css" "$ROOT/js" "$ROOT/assets" "$OUT/"
find "$OUT" -name '.DS_Store' -delete
echo "app/www: $(du -sh "$OUT" | cut -f1) ($(find "$OUT" -type f | wc -l) files)"
