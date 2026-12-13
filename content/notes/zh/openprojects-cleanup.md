---
title: "适配器退出后，谁还在跑？"
summary: "会话中断时，子进程可能还在运行。"
lang: zh
date: "2026-10-18"
project: zh/openprojects
---

Agent Hub 通过适配器启动命令行工具。适配器崩溃后，它启动的进程仍可能留在后台。我加上了识别和清理这些孤儿进程的逻辑。
