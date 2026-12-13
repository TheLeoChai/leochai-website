---
title: "回退时找回旁支对话"
summary: "主会话回退时，还得顾及旁支的历史记录。"
lang: zh
date: "2026-08-16"
project: zh/leos-opencode
---

我修复了回退时恢复对话记录的逻辑。主会话回到较早的节点时，也要重新载入与之对应的 DiveIn 记录。
