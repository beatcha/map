#!/usr/bin/env bash
# Stop on errors, unset variables, or failures inside a pipeline.
set -euo pipefail

# Resolve paths from this script so it can run from any working directory.
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

OUTPUT_DIR="$PROJECT_ROOT/.amplify-hosting"
COMPUTE_DIR="$OUTPUT_DIR/compute/default"
STATIC_DIR="$OUTPUT_DIR/static"

# Require installed build dependencies before attempting the frontend build.
if [[ ! -x "$PROJECT_ROOT/node_modules/.bin/vite" ]]; then
  echo "Vite is not installed. Run npm ci first." >&2
  exit 1
fi

# Build the client, then assemble Amplify's static and compute deployment layout.
"$PROJECT_ROOT/node_modules/.bin/vite" build

rm -rf "$OUTPUT_DIR"
mkdir -p "$COMPUTE_DIR" "$STATIC_DIR" "$COMPUTE_DIR/dist"
cp "$PROJECT_ROOT/server.js" "$COMPUTE_DIR/server.js"
cp "$PROJECT_ROOT/package.json" "$PROJECT_ROOT/package-lock.json" "$COMPUTE_DIR/"
cp -R "$PROJECT_ROOT/dist/." "$STATIC_DIR/"
cp -R "$PROJECT_ROOT/dist/." "$COMPUTE_DIR/dist/"
cp "$PROJECT_ROOT/deploy-manifest.json" "$OUTPUT_DIR/deploy-manifest.json"

# Install only runtime packages in the compute bundle.
(
  cd "$COMPUTE_DIR"
  npm ci --omit=dev
)
