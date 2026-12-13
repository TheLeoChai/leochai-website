---
title: "GPU Worker"
summary: "我可以从另一台电脑给台式机的 GPU 排任务，在 Windows 托盘里查看队列和运行状态。"
lang: zh
types: ["hardware","software"]
start: "2026-09"
end: "2026-09"
stack: ["Node.js","C#","Windows","Git","Model Context Protocol","NVIDIA GPU"]
demo:
  label: 在 GitHub 查看源码
  href: https://github.com/TheLeoChai/gpu-worker
---

发任务时，我把要运行的 Git 版本一起交给台式机。GPU Worker 给每个任务分配独立的工作目录，按队列逐个执行。在发出请求的电脑上，我就能看日志、取消任务，或取回任务生成的文件。

## 电脑重启后，任务还在跑吗？

磁盘上记着“运行中”，任务却可能早在重启时就停了。程序会持久化任务状态，把中途停下的任务标为“已中断”。工作目录也有保留期限，避免旧任务占满硬盘。

在台式机上，我可以用托盘程序控制服务，查看队列和执行状态。公开仓库还附了一个小客户端，方便检查配置是否可用。
