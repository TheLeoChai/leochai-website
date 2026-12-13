# Inkbird Control

A local command and a Windows task for changing a sous vide circulator’s target temperature now or later.

[Web version](https://theleochai.github.io/leochai-website/projects/inkbird-control/)

I wrote a Python command that uses TinyTuya to send a temperature setting to a paired Inkbird circulator. To schedule a single change, a PowerShell script registers the same command with Windows Task Scheduler.

That puts the timer on the computer. It needs to be awake and able to reach the circulator when the task runs. Operation on a live device remains unverified.
