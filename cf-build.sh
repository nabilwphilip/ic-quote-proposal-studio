#!/bin/sh
# Cloudflare Pages build: publish only the app files (no source, no migrations).
set -e
rm -rf dist
mkdir -p dist
cp index.html config.js _headers dist/
cp -r assets dist/assets
printf 'User-agent: *\nDisallow: /\n' > dist/robots.txt
echo "dist ready:"; ls -R dist
