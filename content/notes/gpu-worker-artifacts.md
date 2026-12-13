---
title: "Read-only access to job outputs"
summary: "Collecting a result only needs read access to the saved files."
lang: en
date: "2026-09-25"
project: gpu-worker
---

I added artifact retrieval over MCP and HTTP. The client can fetch the files and use the accompanying metadata to check their integrity, without gaining permission to change the saved outputs.
