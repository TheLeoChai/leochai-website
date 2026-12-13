# Keeping a result in the chosen format

Normalization has to follow the same parameters as the operands.

[Web version](https://theleochai.github.io/leochai-website/notes/pyfloat-normalization/)

2024-05-28

I uploaded and revised the class with a configurable base, precision and exponent range. The tricky part comes after the arithmetic. Even when both inputs fit the format, the result still has to be checked against those limits.
