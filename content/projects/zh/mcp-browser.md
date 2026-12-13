---
title: "MCP Browser"
summary: "我把网页检查和自动化测试合到同一个 Python 服务里，改完代码就能在 Edge 里重跑同一组检查。"
lang: zh
types: ["software","web"]
start: "2026-12"
end: "2026-12"
stack: ["Python","Microsoft Edge","Chrome DevTools Protocol","Model Context Protocol","YAML"]
---

原先有两套浏览器工具，一套用来查看网页，另一套用来跑测试。我把它们合进同一个 MCP 服务，智能体查完问题，就能把这次检查留下来反复运行。

时间线上的 12 月记录的是合并，当时浏览器代码已经存在。

## 把一次排查写成可重复的测试

服务通过 Chrome 开发者工具协议控制 Edge。智能体可以读取页面快照、操作元素，也可以查控制台消息和网络请求。

遇到值得反复检查的地方，就用 YAML 写下操作步骤和预期结果。执行程序会返回 JSON 报告和测试时截取的画面。需要时还可以启用隔离的浏览器上下文，或记录测试覆盖情况。

项目里有本地测试页面，也有一份用来快速检查公开网页的流程文件。
