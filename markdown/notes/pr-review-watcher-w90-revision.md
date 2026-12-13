# Which commit did the reviewer see?

A new push can make a review stale before it reaches GitHub.

[Web version](https://theleochai.github.io/leochai-website/notes/pr-review-watcher-w90-revision/)

2026-10-15

I committed the comment-only adaptation for AI Society. The watcher ties a review to the commit that supplied the diff. If the pull request moves on while the model is reading, the watcher withholds the outdated comment.
