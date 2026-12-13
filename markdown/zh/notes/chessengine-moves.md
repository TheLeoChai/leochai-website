# 一次触发断言的吃子

一条涉及吃王的走法暴露了引擎处理走法时的一个假设。

[网页版本](https://theleochai.github.io/leochai-website/zh/notes/chessengine-moves/)

2025-12-14

团队修正了吃王时触发的断言，补充了测试用例，还加入了通过 XBoard 运行对局的程序。改一条规则，除了要检查引擎给出哪些走法，还得回头看接收走法的代码。那里也藏着对棋局的假设。
