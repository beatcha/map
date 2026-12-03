#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

OUTPUT_DIR="$PROJECT_ROOT/.amplify-hosting"
COMPUTE_DIR="$OUTPUT_DIR/compute/default"
STATIC_DIR="$OUTPUT_DIR/static"

if [[ ! -x "$PROJECT_ROOT/node_modules/.bin/vite" ]]; then
  echo "Vite is not installed. Run npm ci first." >&2
  exit 1
fi


"$PROJECT_ROOT/node_modules/.bin/vite" build

mkdir -p "$PROJECT_ROOT/dist/assets" "$PROJECT_ROOT/dist/data"
cp -R "$PROJECT_ROOT/public/assets/." "$PROJECT_ROOT/dist/assets/"
cp -R "$PROJECT_ROOT/public/data/." "$PROJECT_ROOT/dist/data/"

rm -rf "$OUTPUT_DIR"
mkdir -p "$COMPUTE_DIR" "$STATIC_DIR" "$COMPUTE_DIR/dist"

cp "$PROJECT_ROOT/server.js" "$COMPUTE_DIR/server.js"
cp "$PROJECT_ROOT/package.json" "$PROJECT_ROOT/package-lock.json" "$COMPUTE_DIR/"
cp -R "$PROJECT_ROOT/dist/." "$STATIC_DIR/"
cp -R "$PROJECT_ROOT/dist/." "$COMPUTE_DIR/dist/"
cp "$PROJECT_ROOT/deploy-manifest.json" "$OUTPUT_DIR/deploy-manifest.json"

(
  cd "$COMPUTE_DIR"
  npm ci --omit=dev
)
