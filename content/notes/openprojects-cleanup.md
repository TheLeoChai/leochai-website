---
title: "When an adapter crashes"
summary: "A failed session can leave child processes running."
lang: en
date: "2026-10-18"
project: openprojects
---

The hub launches command-line tools through adapters. An adapter can exit while the processes it started keep running. I added recovery and cleanup for those orphaned processes.
