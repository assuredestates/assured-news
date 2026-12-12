#!/bin/sh
# Publishes the "assured-news" Worker (/news: weekly news + local guides) from this folder.
# Run on thanby's Mac:  sh ~/Pictures/assured-news/publish.sh
# Safe to run again. It only deploys this Worker; it never touches the main site Worker.
set -e
cd "$(dirname "$0")"
grep -q '^name = "assured-news"' wrangler.toml || { echo "Stopped: wrangler.toml is not the assured-news one."; exit 1; }
grep -q 'INDEXNOW_KEY' wrangler.toml || { echo "Stopped: wrangler.toml is the old one. Ask Claude to copy the new files first."; exit 1; }
npx wrangler deploy
echo ""
echo "Done. Tell Claude in the project: done"
