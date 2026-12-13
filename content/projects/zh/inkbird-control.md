---
title: "Inkbird 低温慢煮控制工具"
summary: "用本地命令调整低温慢煮棒的目标水温，也可以交给 Windows 定时执行一次。"
lang: "zh"
types: ["hardware","software"]
start: null
end: null
stack: ["Python","TinyTuya","PowerShell","Windows Task Scheduler"]
---

我用 Python 写了一条命令，通过 TinyTuya 给已配对的 Inkbird 慢煮棒发送目标温度。要预约一次调温，就用 PowerShell 脚本把同一条命令加入 Windows 任务计划程序。

这样一来，负责计时的是电脑。到了执行时间，电脑得处于唤醒状态，还得能连上慢煮棒。命令在实机上的效果尚未验证。
