import type { Lang } from '../../lib/routes'
// In page order. Each label says what the module does in a few words.
const groups = [
  { ask:['What came in?','收到了什么？'], modules:[
    ['Runtime','Receives messages and delivers replies','收消息，送回复'],
    ['Interp','Reads what a message might mean','解读一句话的意思'],
  ]},
  { ask:['What does it change?','改变了什么？'], modules:[
    ['Mind','Records what drew attention and why a view changed','记录注意了什么、看法为何改变'],
    ['Memory','Finds a past experience, or returns nothing','找回相关经历，找不到就留空'],
    ['Emotion','Tests how recall can shift a mood','试验回忆怎样影响心情'],
    ['State','Keeps goals, beliefs and mood apart','分开保存目标、信念和心情'],
  ]},
  { ask:['What happens next?','接下来怎么做？'], modules:[
    ['Arbitrate','Picks an action and explains the choice','选择行动并说明理由'],
    ['Express','Separates private evidence from public words','区分内部依据和对外表述'],
    ['World','Decides whether an action really happened','判定动作是否真的发生'],
  ]},
  { ask:['What sits underneath?','底层靠什么？'], modules:[
    ['LLM','Talks to the language model','连接语言模型'],
    ['Core','Shares record formats and clocks','统一记录格式和时钟'],
  ]},
]
export function modules(lang: Lang, anchors: string[]) {
  const zh = lang === 'zh' ? 1 : 0
  let i = 0
  return groups.map(g => ({
    ask: g.ask[zh],
    modules: g.modules.map(([name,en,cn]) => ({ name, label:zh ? cn : en, anchor:anchors[i++] })),
  }))
}
