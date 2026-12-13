# Peak

A wearable recorder and a local search system that let me ask about past conversations in WeChat or Discord and trace answers back to recordings.

[Web version](https://theleochai.github.io/leochai-website/projects/peak/)

Sometimes I remember the exact words. Other times I can place the conversation on a particular day but only remember the gist. I built Peak so either clue could lead me back to the same stretch of audio.

## Wearable recorder

A XIAO ESP32S3 writes audio to a microSD card in segments. LEDs show recorder status, and a button press takes a photo. Keeping a queue on the card lets capture continue while the desktop is off.

<figure class="flow"><figcaption>Illustration</figcaption><ol><li>Microphone</li><li>ESP32-S3</li><li>Audio files on microSD</li></ol></figure>

## Enclosure

A port opening has to leave room to remove the card beside the charging plug. Moving it changes how much material is left in the wall. After measuring the battery, I lowered the internal platform. The V4C design also gives the module its own seat and adds a microphone seal and light pipes.

The renders show the CAD design. Microphone response, illumination, magnet strength and how well the mount grips clothing still need physical checks.

<figure class="flow"><figcaption>Illustration</figcaption><ol><li>Battery measurement</li><li>Lower platform</li><li>Clearance check</li></ol></figure>

## Job queue

Network storage receives recordings and holds processing jobs until the desktop can take them. The desktop may be offline, and its GPU also handles interactive requests. A worker claims a job for a limited time so that an interrupted job can become available again.

<figure class="flow"><figcaption>Illustration</figcaption><ol><li>Recording</li><li>Persistent queue</li><li>Desktop worker</li></ol></figure>

## Speech processing

A transcript needs timing if I want to find the audio behind a sentence. The worker detects speech, separates speakers, transcribes the words and aligns them to the recording. The backend groups segments into episodes and can produce a daily recap. A late upload can reopen a day it already processed.

<figure class="flow"><figcaption>Illustration</figcaption><ol><li>Speech intervals</li><li>Transcription and alignment</li><li>Timed segments</li></ol></figure>

## Memory search

I can search for a phrase or a similar idea and narrow the results by time. When the system can’t generate embeddings for semantic search, keywords and dates still work. The assistant receives matching segments with their sources so it can ground an answer in the recording.

<figure class="flow"><figcaption>Illustration</figcaption><ol><li>Question and time range</li><li>Search</li><li>Source segments</li></ol></figure>

## WeChat and Discord

WeChat messages reach Hermes through Tencent iLink. An adapter passes them to Peak, which manages history, model choice and retrieval for both WeChat and my dedicated Discord route. Shared chats stay separate.

The desktop transcribes WeChat voice notes and can synthesize spoken replies, with text as a fallback. I verified the voice bridge. Phone playback and switching reply modes during a live conversation still need checking.

<figure class="flow"><figcaption>Illustration</figcaption><ol><li>Voice note</li><li>Desktop transcript</li><li>Peak</li><li>Text or speech</li></ol></figure>
