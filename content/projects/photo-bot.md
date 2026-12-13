---
title: "Photo Bot and Android photo frame"
summary: "A Python service prepares an ordered playlist of photos. An Android frame keeps a copy for offline playback."
lang: "en"
types: ["ai","software","hardware"]
start: "2026-12"
end: null
stack: ["Python","Docker","ImmichFrame API","Kotlin","Android","Gradle","ImmichFrame"]
---

A photo frame needs to know which picture comes next, even when it can’t reach the server. I split the work between Photo Bot, which prepares the photos and sets their order, and an Android app I adapted from ImmichFrame.

## From library to display

On the server, a worker analyses images separately from the code that answers the frame’s requests. The frame uses a subset of the ImmichFrame API to fetch settings, the playlist and the image files.

The app stores both the playlist and the photos locally. The player reads that copy while a separate component handles sync. The difficult case is a connection that drops halfway through an update. The frame still needs a playable set of photos in the right order.
