#!/usr/bin/env bash
# Test, build and publish the public site to gh-pages, served at https://www.leochai.com/.
set -euo pipefail

ROOT="$(git rev-parse --show-toplevel)"
WT="$ROOT/.gh-pages-tmp"
cd "$ROOT"

npm test
PUBLIC_INDEXING=true npm run build
grep -q 'noindex' site/index.html && { echo "Home is marked noindex" >&2; exit 1; }

# Old draft links lead to the live site.
mkdir -p site/leochai-website
cat > site/leochai-website/index.html <<'HTML'
<!doctype html><html lang="en"><title>Leo Chai</title><meta name="robots" content="noindex"><link rel="canonical" href="https://www.leochai.com/"><meta http-equiv="refresh" content="0;url=/"><a href="/">Leo Chai</a></html>
HTML

git fetch -q origin gh-pages
git worktree add -q --detach "$WT" origin/gh-pages
trap 'git -C "$ROOT" worktree remove --force "$WT"' EXIT
git -C "$WT" rm -rfq .
cp -r site/. "$WT/"
git -C "$WT" add -A
if git -C "$WT" diff --cached --quiet; then echo "Nothing to publish."; exit 0; fi
git -C "$WT" commit -qm "Publish site"
git -C "$WT" push -q origin HEAD:gh-pages
echo "Published: https://www.leochai.com/"
