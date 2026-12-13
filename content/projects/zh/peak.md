---
title: Peak
summary: 我做了一套可穿戴录音系统，可以按时间、原话或大意查找录音，也可以直接在微信或 Discord 里提问。
lang: zh
types: [ai, hardware, software]
start: "2026-02"
end: ongoing
stack: [XIAO ESP32S3, C++, PlatformIO, Parametric CAD, Python, Node.js, Qwen3-ASR, pyannote, PostgreSQL, ParadeDB, Redis, Docker, Hermes, Tencent iLink]
media:
  - kind: image
    src: /projects/peak/recorder-back.webp
    alt: 合上的录音器外壳背面，中间有安装导轨，侧面有两个按钮和一个开关
    caption: V4C 外壳背面，CAD 渲染图。背夹滑入燕尾导轨，导轨开口宽 8 mm。两根 20 × 10 × 2 mm 的横条藏在 0.8 mm 厚的外壁后面。
  - kind: image
    src: /projects/peak/recorder-ports.webp
    alt: 录音器接口端，插着 USB-C 插头，上方的 microSD 卡弹出一半
    caption: 接口端，CAD 渲染图。10 × 4.8 mm 的 USB-C 插头上方，是弹出一半的 microSD 卡。接口处的外壁厚 0.85 mm。
---

有时我记得一句原话，有时只记得那天大概聊了什么。为了能从这两种线索找回同一段录音，我把随身录音器、网络存储设备和桌面电脑接到了一起。

## 随身录音器

XIAO ESP32S3 把音频分段写入 microSD 卡，用指示灯显示状态。按下按钮还可以拍照。文件先在卡上排队，桌面电脑关机时也能继续录音。

## 外壳与接口

给充电插头留出开口，还得考虑旁边的卡能不能取出来。开口稍微挪一点，剩下的壳壁厚度也会变。量过电池后，我把内部平台降低了。V4C 还为模块设计了专用安装位，加上了麦克风密封件和导光柱。

这些图展示的是 CAD 设计。麦克风响应、指示灯亮度、磁吸力和夹在衣物上会不会滑动，都还需要实物验证。

## 任务队列

网络存储设备接收录音，给每份录音排好处理任务。桌面电脑有时没开机，显卡也要处理交互请求，所以处理程序每次只在一定期限内认领任务。即使中途离线，任务也能在租期结束后重新被认领。

<figure class="flow"><figcaption>一个任务的几种状态</figcaption><dl><dt>ready</dt><dd>等待认领</dd><dt>leased</dt><dd>已被限时认领。租期一过，可以重新认领。</dd><dt>blocked</dt><dd>等前一个任务完成</dd><dt>succeeded</dt><dd>已完成并返回结果</dd><dt>dead</dt><dd>重试次数用完，不再尝试</dd></dl><small>状态名来自代码。</small></figure>

## 语音转写

要从一句话找回录音，光有文字还不够。桌面程序先找出有人说话的区间，区分不同说话人，再转写语音，把每个词对齐到录音里的时间点。服务端将片段整理成事件，还能生成每日回顾。如果有录音晚到，已经处理过的那一天也能重新整理。

<figure class="flow"><figcaption>一段录音会产生哪些任务</figcaption><dl><dt>transcribe_chunk</dt><dd>把一段音频转成带时间的文字</dd><dt>embed</dt><dd>让它可以按语义检索</dd><dt>summarize_episode</dt><dd>概括一段对话的内容</dd><dt>daily_recap</dt><dd>整理当天的回顾</dd></dl><small>代码中的四种任务类型。</small></figure>

## 记忆检索

记得原话时可以搜关键词，只记得大意时可以按语义查，再用时间缩小范围。即使暂时无法生成语义向量，关键词和日期仍然可用。助手拿到相关片段后，就有了可以追溯的回答依据。

<figure class="flow"><figcaption>一次检索会返回什么</figcaption><dl><dt>results</dt><dd>匹配的片段</dd><dt>parsed</dt><dd>对问题和日期的理解</dd><dt>degraded</dt><dd>哪些功能当时不可用，例如语义向量</dd><dt>evidence_strength</dt><dd>匹配结果能在多大程度上支持回答</dd></dl><small>字段名来自代码。</small></figure>

## 微信与 Discord

微信消息经腾讯 iLink 进入 Hermes，再由适配器转给 Peak。这样，我从微信切到自己的 Discord 专用通道时，仍由 Peak 管理对话历史、模型选择和记忆检索。共享聊天走单独的通道。

微信语音由桌面电脑转成文字。回复也可以合成语音，必要时退回文字。语音桥接已经过验证，手机端播放和在实际对话中切换回复模式仍待确认。
