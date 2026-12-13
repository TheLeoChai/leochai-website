---
title: "ChessEngine"
summary: "A team chess engine for a variant where you must capture if you can."
lang: "en"
types: ["software","ai"]
start: "2025-12"
end: "2025-12"
stack: ["C++17","Python","CMake","NNUE","UCI","XBoard"]
---

In this variant, a single available capture rules out every quiet move. Our team had to carry that rule through move generation, the search for a reply and games the engine plays against itself.

The engine uses Stockfish code and training tools. We explored Lc0 first, then chose an NNUE position evaluator because the engine had to run on a CPU alone. The C++ search uses alpha-beta pruning, and a Python adapter connects XBoard to the engine’s UCI interface.
