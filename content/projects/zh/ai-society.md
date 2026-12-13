---
title: AI Society
summary: 我把对话智能体的记忆、情绪和行动选择拆开研究，追踪一次回复背后的证据。
lang: zh
types: [ai, software]
start: "2026-04"
end: ongoing
stack: [Python, Pydantic, SQLite, llama.cpp, Gemma, Discord]
---

一句回复听起来像是接上了上次的话题，系统却可能根本没查到那段对话。怎么判断过去的经历究竟有没有影响这次回答？我做 AI Society，就是想一路追踪下去，看看智能体注意到了什么、想起了什么，最后又做了什么。

下面这些模块涉及几组不同的实验。我用实际对话研究消息如何收发，用离线回放观察情绪变化，再用一个小型模拟世界检验动作是否真的发生。

## 运行时（Runtime）

运行时检查来自终端和 Discord 的消息，记下重启后该从哪里接续对话，也负责把回复送出去。对话循环给输入标明角色，再把模型输出解析成动作。检查模型和 Discord 是否就绪时，无需往聊天里发测试消息。

<figure class="flow"><figcaption>运行时怎样处理一轮对话</figcaption><dl><dt class="plain">之前</dt><dd>检查消息，恢复对话位置。</dd><dt class="plain">之中</dt><dd>给输入标明角色，再把模型输出解析成动作。</dd><dt class="plain">之后</dt><dd>分发动作，送出回复。</dd></dl></figure>

## 语义解读（Interp）

漏掉一个“不”字，意思就可能完全相反。Interp 可以先标出否定线索，再由模型判断说话人的意图、这句话适用的时间和指代对象。这份解读带着出处和不确定性，还要经过校验，才能影响已保存的状态。

<figure class="flow"><figcaption>一份待校验的解读包含什么</figcaption><dl><dt>discourse_acts</dt><dd>陈述、提问、纠正、玩笑、假设等</dd><dt>temporal_scopes</dt><dd>过去、现在、将来或不限时间</dd><dt>entities</dt><dd>指的是谁或什么，也可以暂不确定</dd><dt>negation_scope</dt><dd>模型运行前先标出的否定线索</dd><dt>ambiguous</dt><dd>没有哪种解读明显更对时标记</dd></dl><small>字段名来自代码。</small></figure>

## 注意与判断（Mind）

一句话可以引起注意，却未必会改变看法。Mind 分别记录什么引起了注意、哪些证据改变了原有判断。状态和记忆模块据此就能区分智能体观察到了什么，又相信了什么。

<figure class="flow"><figcaption>Mind 能记录什么</figcaption><dl><dt class="plain">注意</dt><dd>排队、开始、中断、恢复、完成或错过</dd><dt class="plain">证据</dt><dd>支持、反对或不确定</dd><dt class="plain">信念回忆</dt><dd>有依据、部分有依据或放弃回答</dd></dl></figure>

## 记忆（Memory）

旧对话超出了模型的上下文窗口，以后提问时还有机会再找到它。记忆模块先筛选值得保存的经历，记下出处，检索时再按字词匹配程度或语义相似度排序。两种分数各有各的门槛。如果没有一条达标，这一轮就不给模型补充记忆。

<figure class="flow"><figcaption>四种检索方式，各用对应的门槛</figcaption><dl><dt>lexical_bm25</dt><dd>按字词排序，用字词分数设门槛</dd><dt>vector_cosine</dt><dd>按语义排序，用相似度设门槛</dd><dt>hybrid_rrf</dt><dd>融合两种排序，仍按相似度决定是否采用</dd><dt>state_hybrid</dt><dd>门槛与混合检索相同，已存状态只影响顺序</dd></dl><small>方法名来自代码。</small></figure>

## 情绪（Emotion）

同一件事想起两次，情绪就该加倍吗？在 Mind 模块的一项离线实验里，回忆会短暂改变即时反应，心境则慢慢跟着变化。相同的线索再次出现时，只刷新已有的影响。影响有上限，也会随时间减弱，避免同一段回忆反复放大自己的作用。

<figure class="flow plot"><figcaption>同一段记忆每隔四分钟想起一次，共四次</figcaption><svg viewBox="0 0 640 202" role="img" aria-label="折线图。允许叠加时，每次回忆都比上次更强。只刷新并设上限时，每次都回到同一水平，再逐渐减弱。"><path class="axis" d="M0 200H640"/><path class="loose" d="M0 113 32 134 64 150 64 63 96 96 128 121 128 34 160 74 192 105 192 18 224 62 256 95 288 121 320 140 352 154 384 165 416 174 448 180 480 185 512 189 544 191 576 193 608 195 640 196"/><path class="held" d="M0 113 32 134 64 150 64 113 96 134 128 150 128 113 160 134 192 150 192 113 224 134 256 150 288 162 320 171 352 178 384 184 416 187 448 191 480 193 512 195 544 196 576 197 608 198 640 198"/></svg><p><span>允许影响叠加</span><span>只刷新，并设上限</span></p><small>40 分钟内回忆引起的反应强度。数据由离线模拟按试验参数算出。</small></figure>

## 状态（State）

心情变了，目标的优先级不该跟着被改写。我把目标、信念、关系和情绪分别存成带版本的快照。每次更新只为对应的部分生成新快照。决策模块比较不同动作时，就能以同一组目标为准。

<figure class="flow"><figcaption>每个部分都有自己的快照</figcaption><dl><dt>evidence</dt><dd>证据及出处，包括已撤回的</dd><dt>belief</dt><dd>对每个命题的立场</dd><dt>affect</dt><dd>心境，以及受过多少次评估影响</dd><dt>goal</dt><dd>目标的状态和优先级</dd><dt>relationship</dt><dd>对另一个人的信任</dd></dl><small>快照名来自代码。</small></figure>

## 行动选择（Arbitrate）

面对同一个目标，智能体可以行动，也可以追问或等待。这套基准算法先合并等价的提议，排除不符合条件的选项，再给剩下的打分。即使某个动作特别符合目标，也不能推翻否决结果。每次推荐都会留下选择的依据。目前只有测试会调用这个模块，实际运行的智能体还没有用到。

<figure class="flow"><figcaption>怎样缩小选择范围</figcaption><dl><dt class="plain">合并</dt><dd>等价的提议只算一次。</dd><dt class="plain">否决</dt><dd>过期、不符合条件或意愿太弱，再高的分也不能推翻。</dd><dt class="plain">打分</dt><dd>目标契合度、承诺、把握、可逆程度和代价</dd><dt class="plain">建议</dt><dd>行动、查找信息、等待或推迟</dd></dl></figure>

## 表达（Express）

一句话的依据有多少可以公开？Express 把内部证据和对外表述分开保存。早期原型会在发送前检查候选回复，但同一个意思换个说法，就可能绕过词语检查。怎样引导模型避免泄露隐私，仍是个开放问题。

<figure class="flow pair"><figcaption>哪些留在内部，哪些可以公开</figcaption><div><b>内部</b><code>grounding_ref</code><code>contradicting_stance</code><code>framing</code><code>scope</code><code>parent_act_ref</code></div><div><b>公开</b><code>content</code><code>act_kind</code><code>author_ref</code><code>intended_audience</code><code>corrects / retracts</code></div><small>节选自代码中的字段名。</small></figure>

## 模拟世界（World）

智能体可以提出要做什么，动作是否发生则由模拟环境判定。在这个小型测试环境里，接口先固定行动者的身份，再检查动作，返回执行结果或拒绝原因。运行时可以把结果当作一次新的观察。

<figure class="flow"><figcaption>成功与否只由模拟世界判定</figcaption><dl><dt>committed</dt><dd>动作已经发生。</dd><dt>rejected</dt><dd>没有发生，并附上原因。目标不在或条件未满足，也许值得再试。身份不符就不必再试。</dd><dt>failed / cancelled</dt><dd>尝试结束，没有成功。</dd><dt>in_progress</dt><dd>还没有结果</dd></dl><small>状态名来自代码。</small></figure>

## 模型接口（LLM）

运行时和语义解读模块共用一个模型接口。我可以接上测试后端，观察两边怎样处理失败。做 Gemma 实验时，还可以用控制向量改变模型内部的激活值，提示词里无需写入情绪指令。这项功能默认关闭。我用的服务器版本只在启动时加载向量，换向量就得重启。

<figure class="flow"><figcaption>一个接口，两种后端</figcaption><dl><dt class="plain">llama-server</dt><dd>运行真实模型</dd><dt class="plain">测试后端</dt><dd>不用模型也能返回结果，方便检查调用方怎样应对</dd></dl></figure>

## 基础模块（Core）

要重放一次决策，各个模块得先对齐两件事，发生了什么，以及发生在什么时候。Core 统一了记录格式和标识符类型，还提供了测试时可以手动推进的时钟。遇到错误时，它用固定的诊断信息替换可能包含隐私的异常细节。

<figure class="flow"><figcaption>一条观察记录三个不同的时间</figcaption><dl><dt>occurred_at</dt><dd>什么时候发生</dd><dt>delivered_at</dt><dd>什么时候送达智能体</dd><dt>recorded_at</dt><dd>什么时候存下来</dd></dl><small>字段名来自代码。</small></figure>
