#!/bin/sh
# Publishes the "assured-reports" Worker (/market-reports and /house-prices/...) from this folder.
# Run on the Mac:  sh ~/Pictures/assured-reports/publish.sh
# Safe to run again. It only deploys this Worker; it never touches the main site Worker or the news Worker.
set -e
cd "$(dirname "$0")"
grep -q '^name = "assured-reports"' wrangler.toml || { echo "Stopped: wrangler.toml is not the assured-reports one."; exit 1; }
[ -f src/render.js ] || { echo "Stopped: src/render.js is missing. Ask Claude to copy the files again."; exit 1; }
npx --yes wrangler deploy
echo ""
echo "Done. Tell Claude in the project: done"
