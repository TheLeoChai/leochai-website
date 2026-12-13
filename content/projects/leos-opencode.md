---
title: "Leo’s OpenCode Fork"
summary: "My OpenCode fork compacts long sessions early and gives follow-up questions their own conversation tracks."
lang: en
types: ["ai","software"]
start: "2026-07"
end: "2026-08"
stack: ["TypeScript","Bun","PowerShell","OpenCode"]
demo:
  label: View source on GitHub
  href: https://github.com/TheLeoChai/leos-opencode
---

A coding session can run up against the model’s context limit while the work is still going. I added a way for OpenCode to compact the conversation before it reaches that point. The public fork includes tests for this behavior.

## Taking a question aside

I restored DiveIn so a follow-up discussion can have its own history alongside the main conversation. That meant updating both the app and the runtime. A follow-up has to reach the right session, and reverting a change has to bring back the right track history.

## Keeping the fork current on Windows

An upstream release can change session routes, type checks or the way the runtime loads. My PowerShell updater rebases the fork’s changes onto a chosen upstream tag and stages a replacement build. I keep the source changes separate from the companion configuration in the maintenance guide.
