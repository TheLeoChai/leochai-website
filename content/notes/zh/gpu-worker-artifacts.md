---
title: "只读取回任务结果"
summary: "取回结果只需要读取文件的权限。"
lang: zh
date: "2026-09-25"
project: zh/gpu-worker
---

我加了通过 MCP 和 HTTP 下载任务产物的功能。客户端能取回文件，用随附的元数据检查完整性，同时无权修改已保存的结果。
