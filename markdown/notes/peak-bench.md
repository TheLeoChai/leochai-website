# The camera worked on its own

Getting a picture was only the first test on the ESP32-S3 module.

[Web version](https://theleochai.github.io/leochai-website/notes/peak-bench/)

2026-02-15

After the first capture attempts failed, I got an image from the camera. Running the camera and microphone tasks together exposed contention. A successful frame answered the camera question while leaving simultaneous capture open.
