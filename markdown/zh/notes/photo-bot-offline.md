# 离线缓存里该存什么？

要让相框按顺序播放，光把照片存下来还不够。

[网页版本](https://theleochai.github.io/leochai-website/zh/notes/photo-bot-offline/)

2026-12-07

我选了 ImmichFrame 的原生安卓播放器作为起点，把相框和服务器之间要交换的内容写了下来。既然由服务器安排播放顺序，相框就得把顺序也存下来。这样，即便下一轮同步卡住，播放器查一下本地列表就知道该放哪张。
