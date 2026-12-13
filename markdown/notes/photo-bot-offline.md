# What belongs in the offline cache?

An ordered slideshow needs more than a folder full of photos.

[Web version](https://theleochai.github.io/leochai-website/notes/photo-bot-offline/)

2026-12-07

I chose ImmichFrame’s native Android player as the starting point and wrote down what the frame and server would exchange. The server decides the order, so that order has to travel with the images. Caching the playlist gives the player a local answer to “what comes next?” even if the next sync stalls.
