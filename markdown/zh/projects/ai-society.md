# AI Society

我把对话智能体的记忆、情绪和行动选择拆开研究，追踪一次回复背后的证据。

[网页版本](https://theleochai.github.io/leochai-website/zh/projects/ai-society/)

一句回复听起来像是接上了上次的话题，系统却可能根本没查到那段对话。怎么判断过去的经历究竟有没有影响这次回答？我做 AI Society，就是想一路追踪下去，看看智能体注意到了什么、想起了什么，最后又做了什么。

下面这些模块涉及几组不同的实验。我用实际对话研究消息如何收发，用离线回放观察情绪变化，再用一个小型模拟世界检验动作是否真的发生。

## 记忆（Memory）

旧对话超出了模型的上下文窗口，以后提问时还有机会再找到它。记忆模块先筛选值得保存的经历，记下出处，检索时再按字词匹配程度或语义相似度排序。两种分数各有各的门槛。如果没有一条达标，这一轮就不给模型补充记忆。

<figure class="flow"><figcaption>示意图</figcaption><ol><li>线索</li><li>记忆检索</li><li>返回匹配记录或留空</li></ol></figure>

## 情绪（Emotion）

同一件事想起两次，情绪就该加倍吗？在 Mind 模块的一项离线实验里，回忆会短暂改变即时反应，心境则慢慢跟着变化。相同的线索再次出现时，只刷新已有的影响。影响有上限，也会随时间减弱，避免同一段回忆反复放大自己的作用。

<figure class="flow"><figcaption>示意图</figcaption><ol><li>回忆</li><li>即时反应</li><li>心境逐渐变化</li></ol></figure>

## 注意与判断（Mind）

一句话可以引起注意，却未必会改变看法。Mind 分别记录什么引起了注意、哪些证据改变了原有判断。状态和记忆模块据此就能区分智能体观察到了什么，又相信了什么。

<figure class="flow"><figcaption>示意图</figcaption><ol><li>对话中的证据</li><li>Mind</li><li>注意与立场记录</li></ol></figure>

## 语义解读（Interp）

漏掉一个“不”字，意思就可能完全相反。Interp 可以先标出否定线索，再由模型判断说话人的意图、这句话适用的时间和指代对象。这份解读带着出处和不确定性，还要经过校验，才能影响已保存的状态。

<figure class="flow"><figcaption>示意图</figcaption><ol><li>观察记录</li><li>Interp</li><li>待校验的解读</li></ol></figure>

## 状态（State）

心情变了，目标的优先级不该跟着被改写。我把目标、信念、关系和情绪分别存成带版本的快照。每次更新只为对应的部分生成新快照。决策模块比较不同动作时，就能以同一组目标为准。

<figure class="flow"><figcaption>示意图</figcaption><ol><li>已校验的变更</li><li>State</li><li>新快照</li></ol></figure>

## 行动选择（Arbitrate）

面对同一个目标，智能体可以行动，也可以追问或等待。这套基准算法先合并等价的提议，排除不符合条件的选项，再给剩下的打分。即使某个动作特别符合目标，也不能推翻否决结果。每次推荐都会留下选择的依据。

<figure class="flow"><figcaption>示意图</figcaption><ol><li>行动提议与目标</li><li>Arbitrate</li><li>建议及理由</li></ol></figure>

## 模型接口（LLM）

运行时和语义解读模块共用一个模型接口。我可以接上测试后端，观察两边怎样处理失败。做 Gemma 实验时，还可以用控制向量改变模型内部的激活值，提示词里无需写入情绪指令。这项功能默认关闭。我用的服务器版本只在启动时加载向量，换向量就得重启。

<figure class="flow"><figcaption>示意图</figcaption><ol><li>生成请求</li><li>模型接口</li><li>返回结果或报错</li></ol></figure>

## 表达（Express）

一句话的依据有多少可以公开？Express 把内部证据和对外表述分开保存。早期原型会在发送前检查候选回复，但同一个意思换个说法，就可能绕过词语检查。怎样引导模型避免泄露隐私，仍是个开放问题。

<figure class="flow"><figcaption>示意图</figcaption><ol><li>已采纳的陈述</li><li>Express</li><li>对外表述</li></ol></figure>

## 模拟世界（World）

智能体可以提出要做什么，动作是否发生则由模拟环境判定。在这个小型测试环境里，接口先固定行动者的身份，再检查动作，返回执行结果或拒绝原因。运行时可以把结果当作一次新的观察。

<figure class="flow"><figcaption>示意图</figcaption><ol><li>动作提议</li><li>模拟世界</li><li>可观察的结果</li></ol></figure>

## 运行时（Runtime）

运行时检查来自终端和 Discord 的消息，记下重启后该从哪里接续对话，也负责把回复送出去。对话循环给输入标明角色，再把模型输出解析成动作。检查模型和 Discord 是否就绪时，无需往聊天里发测试消息。

<figure class="flow"><figcaption>示意图</figcaption><ol><li>渠道消息</li><li>运行时</li><li>分发动作</li></ol></figure>

## 基础模块（Core）

要重放一次决策，各个模块得先对齐两件事，发生了什么，以及发生在什么时候。Core 统一了记录格式和标识符类型，还提供了测试时可以手动推进的时钟。遇到错误时，它用固定的诊断信息替换可能包含隐私的异常细节。

<figure class="flow"><figcaption>示意图</figcaption><ol><li>事件字段</li><li>Core</li><li>通过校验的记录</li></ol></figure>
