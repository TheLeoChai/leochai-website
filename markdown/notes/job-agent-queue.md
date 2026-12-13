# A blocked form can wait

One application awaiting attention could hold up the queue.

[Web version](https://www.leochai.com/notes/job-agent-queue/)

2026-09-27

I changed the desktop worker so a closed or blocked application would no longer stall the jobs behind it. A form can still need a human answer while the worker moves on to the next one.
