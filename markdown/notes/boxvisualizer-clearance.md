# When two boxes almost touch

Adding a manual editor exposed a distinction between avoiding overlap and leaving enough room.

[Web version](https://theleochai.github.io/leochai-website/notes/boxvisualizer-clearance/)

2026-04-08

I added a manual 3D editor alongside fixes to the packing algorithm and more tests. Consider two boxes with a sliver of space between them. They pass an overlap check, yet that gap can still be smaller than the clearance you asked for.

That distinction matters twice. The solver has to account for it when it proposes a position, and the editor has to apply the same rule when you turn the box yourself.
