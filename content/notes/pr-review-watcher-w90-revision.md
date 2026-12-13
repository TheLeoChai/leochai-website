---
title: "Which commit did the reviewer see?"
summary: "A new push can make a review stale before it reaches GitHub."
lang: en
date: "2026-10-15"
project: pr-review-watcher-w90
---

I committed the comment-only adaptation for AI Society. The watcher ties a review to the commit that supplied the diff. If the pull request moves on while the model is reading, the watcher withholds the outdated comment.
