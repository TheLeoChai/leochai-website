# 给 Python 整数限定字长

笔记本用自定义类型模拟 32 位寄存器。

[网页版本](https://theleochai.github.io/leochai-website/zh/notes/mips-emulator-registers/)

2025-07-16

我上传了笔记本，当天又更新了代码。模拟指令时，有个细节很容易忽略。Python 整数可以超过 32 位，寄存器却只有 32 位可用。我给寄存器单独定义了整数类型，把这个限制写进了类型里。
