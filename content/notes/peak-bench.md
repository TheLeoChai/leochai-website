---
title: The camera worked on its own
summary: Getting a picture was only the first test on the ESP32-S3 module.
lang: en
date: "2026-02-15"
project: peak
---

After the first capture attempts failed, I got an image from the camera. Running the camera and microphone tasks together exposed contention. A successful frame answered the camera question while leaving simultaneous capture open.
