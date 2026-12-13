---
title: "OpenProjects"
summary: "不同厂商的编程智能体可以一起审阅方案，分工时也能共用同一份项目资料。"
lang: zh
types: ["ai","software"]
start: "2026-08"
end: "ongoing"
stack: ["TypeScript","Node.js","Model Context Protocol","Agent Client Protocol"]
demo:
  label: 在 GitHub 查看源码
  href: https://github.com/TheLeoChai/openprojects
---

方案还没定稿时，改起来最省事。我做 Agent Hub，就是想让编程助手在写方案时请另一家的智能体挑毛病，还能在同一个会话里继续追问。耗时较长的任务可以单独跑，完成后再唤醒发起任务的助手。

OpenProjects 是这个工具的公开版本。

## 项目说明只写一份

命令行助手通过模型上下文协议（MCP）提问或分派任务。中枢在项目目录里启动另一个助手，双方读取同一份 `AGENTS.md` 和 `knowledge/` 目录。不用给每个工具各存一份说明，也就不会改了这份、漏了那份。

各家工具沿用自己的登录方式。中枢在本地记录运行状态，把结果交回发起方。

## 命令执行前先检查

智能体会执行终端命令，其中有些不能不看就放行。可选的规则会先检查每条命令，连脚本和引号里的内容也会读，把危险命令包进另一条命令里也藏不住。

<figure class="flow"><figcaption>规则给出的判断</figcaption><dl><dt>npm test</dt><dd>放行</dd><dt>git push origin search-fix</dt><dd>请示主智能体</dd><dt>bash -c "cd web &amp;&amp; git push --force origin main"</dt><dd>请示真人</dd><dt>git commit -m "never git push --force origin main"</dt><dd>放行，这些字只出现在提交说明里</dd><dt>cat ~/.codex/auth.json</dt><dd>拒绝，文件里存着登录凭证</dd></dl><small><a href="https://github.com/TheLeoChai/openprojects/blob/b7dc9aba0cd89beeed2339e7857c9d65eba273bc/src/policy/evaluate.ts">src/policy/evaluate.ts</a> 的输出。这些命令只做了检查，没有执行。</small></figure>

## 哪些组合实际跑过

不同命令行工具启动会话、处理登录的方式各有差异。公开文档写明了哪些已经实际跑过，哪些只有代码。

<figure class="flow"><figcaption>1.0 版的状态</figcaption><dl><dt class="plain">Claude Code、Codex、Antigravity</dt><dd>作为发起方和执行方都实际测试过</dd><dt class="plain">Cursor、Gemini CLI</dt><dd>已有代码，尚未测试</dd></dl><small>来自公开仓库的 README。</small></figure>

## 崩溃之后怎样清理

中枢如果被强行结束，它启动的智能体可能还在运行。下一个中枢启动时会读取归属记录，逐个判断这些遗留进程。光看进程编号不够，因为系统可能已经把这个编号分给了别的程序。

<figure class="flow"><figcaption>下一个中枢怎样处理</figcaption><dl><dt class="plain">确认无人管理</dt><dd>连同它启动的子进程一起结束</dd><dt class="plain">已经退出</dt><dd>清掉记录</dd><dt class="plain">编号已被占用</dt><dd>不动新进程，只清掉记录</dd><dt class="plain">属于另一个运行中的中枢</dt><dd>不动它</dd><dt class="plain">无法确认</dt><dd>只报告，不结束任何进程</dd></dl><small>来自 <a href="https://github.com/TheLeoChai/openprojects/blob/b7dc9aba0cd89beeed2339e7857c9d65eba273bc/src/adapter-owners.ts">src/adapter-owners.ts</a>。</small></figure>
