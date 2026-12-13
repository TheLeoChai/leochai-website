---
title: "PR Review Watcher"
summary: "定时审阅拉取请求，在发布评论前检查代码有没有在评审期间发生变化。"
lang: zh
types: ["ai","software"]
start: "2026-09"
end: "2026-10"
stack: ["PowerShell","GitHub CLI","Claude Code","Windows Task Scheduler"]
---

我为 AI Society 改造了一个 Windows 定时评审工具，让它只发表评论。PowerShell 通过 GitHub CLI 收集拉取请求的说明、代码差异和检查结果。Claude Code 在禁用工具的情况下，只根据这些材料评审。

发评论前，程序会核对最新提交是否仍是刚审过的版本。重启后，它会对照本地状态和 GitHub 上已有的评审记录，避免重复评论。
