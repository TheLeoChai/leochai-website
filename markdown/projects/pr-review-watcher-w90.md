# PR Review Watcher

A scheduled pull request reviewer that checks whether the code changed while the review was underway.

[Web version](https://theleochai.github.io/leochai-website/projects/pr-review-watcher-w90/)

I adapted a Windows watcher for comment-only reviews on AI Society. PowerShell collects the pull request description, diff and check results through GitHub CLI. Claude Code reviews only that material with its tools disabled.

Before posting, the watcher checks that the latest commit is still the one it reviewed. After a restart it can compare local state with GitHub’s record of posted reviews to avoid commenting twice.
