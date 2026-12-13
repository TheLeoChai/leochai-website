# Read-only access to job outputs

Collecting a result only needs read access to the saved files.

[Web version](https://theleochai.github.io/leochai-website/notes/gpu-worker-artifacts/)

2026-09-25

I added artifact retrieval over MCP and HTTP. The client can fetch the files and use the accompanying metadata to check their integrity, without gaining permission to change the saved outputs.
