---
title: Two queues for one recording
summary: The recorder and the desktop can go offline at different times.
lang: en
date: "2026-10-23"
project: peak
---

The recorder writes audio in segments and keeps a queue on the card. Once a file reaches network storage, a second queue holds the work of processing it. Splitting the handoff here lets the recorder finish a file without waiting for the desktop GPU.
