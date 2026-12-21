#!/usr/bin/env sh
set -e
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 22 LTS is required. Install it from https://nodejs.org and reopen the terminal."
  exit 1
fi
node scripts/setup-local.mjs
