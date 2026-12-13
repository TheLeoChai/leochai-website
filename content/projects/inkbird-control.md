---
title: "Inkbird Control"
summary: "A local command and a Windows task for changing a sous vide circulator’s target temperature now or later."
lang: "en"
types: ["hardware","software"]
start: null
end: null
stack: ["Python","TinyTuya","PowerShell","Windows Task Scheduler"]
---

I wrote a Python command that uses TinyTuya to send a temperature setting to a paired Inkbird circulator. To schedule a single change, a PowerShell script registers the same command with Windows Task Scheduler.

That puts the timer on the computer. It needs to be awake and able to reach the circulator when the task runs. Operation on a live device remains unverified.
