---
title: Peak
summary: A wearable recorder and a local search system that let me ask about past conversations in WeChat or Discord and trace answers back to recordings.
lang: en
types: [ai, hardware, software]
start: "2026-02"
end: ongoing
stack: [XIAO ESP32S3, C++, PlatformIO, Parametric CAD, Python, Node.js, Qwen3-ASR, pyannote, PostgreSQL, ParadeDB, Redis, Docker, Hermes, Tencent iLink]
media:
  - kind: image
    src: /projects/peak/recorder-back.webp
    alt: Back of the closed recorder case, with a mounting rail across it and two buttons and a switch on one side
    caption: The back of the V4C case, as a CAD render. The clip slides into a dovetail rail 8 mm wide at its mouth. Two hidden 20 × 10 × 2 mm bars sit behind a 0.8 mm wall.
  - kind: image
    src: /projects/peak/recorder-ports.webp
    alt: Port end of the recorder case with a USB-C plug inserted and a microSD card partly ejected above it
    caption: The port end, as a CAD render. A 10 × 4.8 mm USB-C plug fits below a half-ejected microSD card. The wall around the ports is 0.85 mm thick.
---

Sometimes I remember the exact words. Other times I can place the conversation on a particular day but only remember the gist. I built Peak so either clue could lead me back to the same stretch of audio.

## Wearable recorder

A XIAO ESP32S3 writes audio to a microSD card in segments. LEDs show recorder status, and a button press takes a photo. Keeping a queue on the card lets capture continue while the desktop is off.

## Enclosure

A port opening has to leave room to remove the card beside the charging plug. Moving it changes how much material is left in the wall. After measuring the battery, I lowered the internal platform. The V4C design also gives the module its own seat and adds a microphone seal and light pipes.

The renders show the CAD design. Microphone response, illumination, magnet strength and how well the mount grips clothing still need physical checks.

## Job queue

Network storage receives recordings and holds processing jobs until the desktop can take them. The desktop may be offline, and its GPU also handles interactive requests. A worker claims a job for a limited time so that an interrupted job can become available again.

<figure class="flow"><figcaption>What happens to a job</figcaption><dl><dt>ready</dt><dd>Waiting for a worker</dd><dt>leased</dt><dd>Claimed for a limited time. If the lease runs out, the job can be claimed again.</dd><dt>blocked</dt><dd>Waiting for an earlier job to finish</dd><dt>succeeded</dt><dd>Done, with a result</dd><dt>dead</dt><dd>Out of attempts, so it stops retrying</dd></dl><small>State names from the code.</small></figure>

## Speech processing

A transcript needs timing if I want to find the audio behind a sentence. The worker detects speech, separates speakers, transcribes the words and aligns them to the recording. The backend groups segments into episodes and can produce a daily recap. A late upload can reopen a day it already processed.

<figure class="flow"><figcaption>The jobs behind one recording</figcaption><dl><dt>transcribe_chunk</dt><dd>Turn a stretch of audio into timed text</dd><dt>embed</dt><dd>Make it searchable by meaning</dd><dt>summarize_episode</dt><dd>Describe what one conversation covered</dd><dt>daily_recap</dt><dd>Pull the day together</dd></dl><small>Four of the job types in the code.</small></figure>

## Memory search

I can search for a phrase or a similar idea and narrow the results by time. When the system can’t generate embeddings for semantic search, keywords and dates still work. The assistant receives matching segments with their sources so it can ground an answer in the recording.

<figure class="flow"><figcaption>What a search sends back</figcaption><dl><dt>results</dt><dd>Matching segments</dd><dt>parsed</dt><dd>How the question and its dates were understood</dd><dt>degraded</dt><dd>Anything that was unavailable, such as embeddings</dd><dt>evidence_strength</dt><dd>How well the matches support an answer</dd></dl><small>Field names from the code.</small></figure>

## WeChat and Discord

WeChat messages reach Hermes through Tencent iLink. An adapter passes them to Peak, which manages history, model choice and retrieval for both WeChat and my dedicated Discord route. Shared chats stay separate.

The desktop transcribes WeChat voice notes and can synthesize spoken replies, with text as a fallback. I verified the voice bridge. Phone playback and switching reply modes during a live conversation still need checking.
