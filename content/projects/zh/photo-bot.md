---
title: "Photo Bot 与安卓电子相框"
summary: "Python 服务把照片排好顺序，安卓相框在本地存一份，断网时也能继续播放。"
lang: "zh"
types: ["ai","software","hardware"]
start: "2026-12"
end: null
stack: ["Python","Docker","ImmichFrame API","Kotlin","Android","Gradle","ImmichFrame"]
---

即使连不上服务器，相框也得知道下一张该放哪张。我把这件事分给两端。Photo Bot 负责处理照片、安排播放顺序，相框上则运行我基于 ImmichFrame 改写的安卓应用。

## 从图库到屏幕

在服务端，后台任务负责分析图片，另一部分代码专门响应相框的请求。相框只用到 ImmichFrame 的一部分接口，就能取回设置、播放列表和图片文件。

应用把列表和照片一起存到本地。播放器读本地副本，另一个模块负责同步。最棘手的情况是更新到一半突然断网。这时相框手里还得有一套能按顺序播放的照片。
