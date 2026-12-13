# Giving Python integers a width

The notebook uses a custom type to model a 32-bit register.

[Web version](https://theleochai.github.io/leochai-website/notes/mips-emulator-registers/)

2025-07-16

I uploaded the notebook and updated the code the same day. One detail behind the instructions is easy to miss. A Python integer can grow past 32 bits, but a simulated register has only 32 bits to hold the result. I put that limit in the integer representation used by the registers.
