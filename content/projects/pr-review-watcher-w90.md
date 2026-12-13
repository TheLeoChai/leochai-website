---
title: "PR Review Watcher"
summary: "A scheduled pull request reviewer that checks whether the code changed while the review was underway."
lang: en
types: ["ai","software"]
start: "2026-09"
end: "2026-10"
stack: ["PowerShell","GitHub CLI","Claude Code","Windows Task Scheduler"]
---

I adapted a Windows watcher for comment-only reviews on AI Society. PowerShell collects the pull request description, diff and check results through GitHub CLI. Claude Code reviews only that material with its tools disabled.

Before posting, the watcher checks that the latest commit is still the one it reviewed. After a restart it can compare local state with GitHub’s record of posted reviews to avoid commenting twice.
