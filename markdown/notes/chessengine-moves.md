# A capture that tripped an assertion

A king capture exposed an assumption in the team’s move handling.

[Web version](https://theleochai.github.io/leochai-website/notes/chessengine-moves/)

2025-12-14

The team fixed an assertion involving a king capture and added test cases and an XBoard match runner. A rule change reaches beyond the list of moves on offer. The code that accepts a move also has assumptions about what can happen on the board.
