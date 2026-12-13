---
title: "ChessEngine 国际象棋引擎"
summary: "团队开发的国际象棋变体引擎。只要有合法的吃子走法，就必须吃子。"
lang: "zh"
types: ["software","ai"]
start: "2025-12"
end: "2025-12"
stack: ["C++17","Python","CMake","NNUE","UCI","XBoard"]
---

在这个变体里，只要有一步棋能合法吃子，所有不吃子的走法就都得排除。我们要让引擎在生成走法、搜索对手的应招和自我对弈时都遵守这条规则。

项目用到了 Stockfish 的代码和训练工具。团队起初尝试了 Lc0，后来考虑到运行环境只有 CPU，改用 NNUE 评估局面。C++ 引擎用 Alpha-Beta 剪枝缩小搜索范围，Python 适配器负责在 XBoard 和引擎的 UCI 接口之间转换指令。
