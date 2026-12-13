---
title: "GPU Worker"
summary: "A Windows tray app and MCP server let me queue work on a desktop GPU from another machine."
lang: en
types: ["hardware","software"]
start: "2026-09"
end: "2026-09"
stack: ["Node.js","C#","Windows","Git","Model Context Protocol","NVIDIA GPU"]
demo:
  label: View source on GitHub
  href: https://github.com/TheLeoChai/gpu-worker
---

I can send the desktop a job and the Git revision it should run against. GPU Worker gives each job a separate workspace and runs one at a time. From the machine that sent the request, I can follow the logs, cancel the job or collect the files it produced.

## What happens after a restart?

A job marked “running” on disk may have stopped when the desktop restarted. The worker saves job state and marks interrupted work accordingly. It also limits how long workspaces stick around so old jobs don’t fill the drive.

On the desktop, the tray app controls the service and shows both the queue and the worker’s status. The public repository includes a small client for checking the setup.
