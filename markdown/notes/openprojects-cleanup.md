# When an adapter crashes

A failed session can leave child processes running.

[Web version](https://theleochai.github.io/leochai-website/notes/openprojects-cleanup/)

2026-10-18

The hub launches command-line tools through adapters. An adapter can exit while the processes it started keep running. I added recovery and cleanup for those orphaned processes.
