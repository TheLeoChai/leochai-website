---
title: "我的 OpenCode 分支"
summary: "我给 OpenCode 加了提前压缩上下文的功能，也恢复了 DiveIn，让追问有独立的对话记录。"
lang: zh
types: ["ai","software"]
start: "2026-07"
end: "2026-08"
stack: ["TypeScript","Bun","PowerShell","OpenCode"]
demo:
  label: 在 GitHub 查看源码
  href: https://github.com/TheLeoChai/leos-opencode
---

代码还没改完，长对话就可能先碰到模型的上下文上限。我给 OpenCode 加了一条处理路径，在触及上限前就压缩对话。公开分支里有针对这项功能的测试。

## 把一个问题单独展开

我恢复了 DiveIn 功能，让追问能在主对话旁边另开一条线，保留自己的历史记录。为此，应用和运行时都得改。追问要发到对应的会话，回退时也得找回那条对话线上的记录。

## 在 Windows 上跟进上游版本

上游更新可能改变会话路由、类型检查或运行时的加载方式。我写的 PowerShell 更新工具会把自己的改动变基到选定的上游标签，再准备好替换用的构建版本。维护指南把源码补丁和配套工具的配置分开说明。
