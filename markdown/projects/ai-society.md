# AI Society

I study how a conversational agent recalls an experience, changes its stance and decides whether to respond.

[Web version](https://theleochai.github.io/leochai-website/projects/ai-society/)

A reply can sound familiar even when the agent retrieved nothing. How would I know whether an earlier conversation actually mattered? I built AI Society to trace what the agent noticed, what it recalled and which decisions reached the outside world.

The modules below span several experiments. Conversation, offline replay and a small simulated world each give me a different way to test a decision.

## Memory

Once a conversation falls out of the model’s immediate context, a later question can bring it back. Memory checks which experiences to keep, stores their sources and ranks possible matches by wording or meaning. Each scoring method needs its own cutoff. If nothing clears it, the runtime gets no memory for that turn.

<figure class="flow"><figcaption>Illustration</figcaption><ol><li>Cue</li><li>Memory search</li><li>Match or no result</li></ol></figure>

## Emotion

What happens if the same memory comes up twice? In an offline experiment inside Mind, recall briefly changes a fast reaction. Mood follows more slowly. Repeating a cue refreshes the effect, which fades over time and has an upper limit. This lets me study repetition without letting a single memory amplify itself indefinitely.

<figure class="flow"><figcaption>Illustration</figcaption><ol><li>Recalled experience</li><li>Fast reaction</li><li>Slower shift in mood</li></ol></figure>

## Mind

A message can catch the agent’s attention without changing its mind. This module records what drew attention and which evidence supported a change in stance. State and Memory can then use that record to distinguish an observation from a belief.

<figure class="flow"><figcaption>Illustration</figcaption><ol><li>Conversation evidence</li><li>Mind</li><li>Attention and stance records</li></ol></figure>

## Interp

A single negation can reverse the meaning of a sentence. Interp can flag it before the model proposes what the speaker is doing, when the statement applies and who it refers to. The proposal carries its source and any uncertainty into validation before it can affect saved state.

<figure class="flow"><figcaption>Illustration</figcaption><ol><li>Observation</li><li>Interp</li><li>Proposed reading</li></ol></figure>

## State

A change in mood should leave a goal’s priority alone. State keeps separate, versioned snapshots for goals, beliefs, relationships and emotion. Each update produces a new snapshot for one area. The decision code can then compare actions against the same set of goals.

<figure class="flow"><figcaption>Illustration</figcaption><ol><li>Validated change</li><li>State</li><li>Updated snapshot</li></ol></figure>

## Arbitrate

Several actions may fit a goal, including asking for more information or waiting. This baseline merges equivalent proposals and rules out ineligible ones before scoring the rest. A strong match can’t override a veto. The recommendation comes with a record of how it won.

<figure class="flow"><figcaption>Illustration</figcaption><ol><li>Proposals and goals</li><li>Arbitrate</li><li>Recommendation and reasons</li></ol></figure>

## LLM

The runtime and Interp use one interface for model requests. A test backend lets me check how both handle failures. For experiments with Gemma, optional control vectors change internal activations without adding mood instructions to the prompt. Steering defaults to off. The server version I used loads vectors at startup, so changing them requires a restart.

<figure class="flow"><figcaption>Illustration</figcaption><ol><li>Generation request</li><li>LLM interface</li><li>Result or failure</li></ol></figure>

## Express

Which parts of a proposed statement can be shared? Express keeps the supporting evidence private and defines a separate public version of a claim. An earlier prototype checked candidate replies before sending them, but paraphrases could slip past its word checks. How to steer the model away from disclosures remains an open question.

<figure class="flow"><figcaption>Illustration</figcaption><ol><li>Adopted claim</li><li>Express</li><li>Public wording</li></ol></figure>

## World

An agent can propose an action. Only the simulator can say whether it happened. In this small test world, the interface fixes who is acting, checks the proposal and returns an outcome or a rejection. The runtime can use that result as a fresh observation.

<figure class="flow"><figcaption>Illustration</figcaption><ol><li>Proposed action</li><li>World</li><li>Observed outcome</li></ol></figure>

## Runtime

Runtime checks incoming terminal and Discord events, tracks conversation position across restarts and handles delivery. The conversation loop labels inputs by role and turns parsed model output into actions. I can check whether the model and Discord are ready without sending a diagnostic reply into the conversation.

<figure class="flow"><figcaption>Illustration</figcaption><ol><li>Channel event</li><li>Runtime</li><li>Routed action</li></ol></figure>

## Core

To replay a decision, the modules need to agree on the event and its timing. Core gives them shared record formats, typed identifiers and clocks I can advance by hand in tests. It also replaces private error details with fixed diagnostic messages.

<figure class="flow"><figcaption>Illustration</figcaption><ol><li>Event fields</li><li>Core</li><li>Validated record</li></ol></figure>
