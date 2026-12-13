---
title: "A capture that tripped an assertion"
summary: "A king capture exposed an assumption in the team’s move handling."
lang: "en"
date: "2025-12-14"
project: "chessengine"
---

The team fixed an assertion involving a king capture and added test cases and an XBoard match runner. A rule change reaches beyond the list of moves on offer. The code that accepts a move also has assumptions about what can happen on the board.
