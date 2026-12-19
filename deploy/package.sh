#!/usr/bin/env bash
set -euo pipefail
: "${GITHUB_SHA:?}"
[[ $GITHUB_SHA =~ ^[a-f0-9]{40}$ ]]
stage=$(mktemp -d)
trap 'rm -rf -- "$stage"' EXIT
cp -R apps/web/dist "$stage/web"
cp apps/server/dist/index.mjs "$stage/server.mjs"
cp apps/server/dist/ticketWorker.mjs "$stage/ticketWorker.mjs"
printf '%s\n' "$GITHUB_SHA" > "$stage/web/revision.txt"
mkdir -p release
COPYFILE_DISABLE=1 tar -czf release/release.tar.gz -C "$stage" web server.mjs ticketWorker.mjs
cp deploy/{activate,upload}.sh release/
