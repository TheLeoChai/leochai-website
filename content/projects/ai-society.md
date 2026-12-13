---
title: AI Society
summary: I study how a conversational agent recalls an experience, changes its stance and decides whether to respond.
lang: en
types: [ai, software]
start: "2026-04"
end: ongoing
stack: [Python, Pydantic, SQLite, llama.cpp, Gemma, Discord]
---

A reply can sound familiar even when the agent retrieved nothing. How would I know whether an earlier conversation actually mattered? I built AI Society to trace what the agent noticed, what it recalled and which decisions reached the outside world.

The modules below span several experiments. Conversation, offline replay and a small simulated world each give me a different way to test a decision.

## Runtime

Runtime checks incoming terminal and Discord events, tracks conversation position across restarts and handles delivery. The conversation loop labels inputs by role and turns parsed model output into actions. I can check whether the model and Discord are ready without sending a diagnostic reply into the conversation.

<figure class="flow"><figcaption>One turn through Runtime</figcaption><dl><dt class="plain">Before</dt><dd>Screen the event and restore the place in the conversation.</dd><dt class="plain">During</dt><dd>Label each input by role, then parse the model’s output into actions.</dd><dt class="plain">After</dt><dd>Route each action and handle delivery.</dd></dl></figure>

## Interp

A single negation can reverse the meaning of a sentence. Interp can flag it before the model proposes what the speaker is doing, when the statement applies and who it refers to. The proposal carries its source and any uncertainty into validation before it can affect saved state.

<figure class="flow"><figcaption>What a proposed reading contains</figcaption><dl><dt>discourse_acts</dt><dd>Statement, question, correction, joke, hypothetical…</dd><dt>temporal_scopes</dt><dd>Past, present, future or timeless</dd><dt>entities</dt><dd>Who or what it refers to. The answer may stay unresolved.</dd><dt>negation_scope</dt><dd>The cue flagged before the model runs</dd><dt>ambiguous</dt><dd>Set when one reading isn’t clearly right</dd></dl><small>Field names from the code.</small></figure>

## Mind

A message can catch the agent’s attention without changing its mind. This module records what drew attention and which evidence supported a change in stance. State and Memory can then use that record to distinguish an observation from a belief.

<figure class="flow"><figcaption>What Mind can record</figcaption><dl><dt class="plain">attention</dt><dd>Queued, started, interrupted, resumed, completed or missed</dd><dt class="plain">evidence</dt><dd>Supports, opposes or is uncertain</dd><dt class="plain">belief recall</dt><dd>Qualified, partial or abstained</dd></dl></figure>

## Memory

Once a conversation falls out of the model’s immediate context, a later question can bring it back. Memory checks which experiences to keep, stores their sources and ranks possible matches by wording or meaning. Each scoring method needs its own cutoff. If nothing clears it, the runtime gets no memory for that turn.

<figure class="flow"><figcaption>Four ways to search, each with a matching cutoff</figcaption><dl><dt>lexical_bm25</dt><dd>Ranks by words. Cuts off on the word score.</dd><dt>vector_cosine</dt><dd>Ranks by meaning. Cuts off on similarity.</dd><dt>hybrid_rrf</dt><dd>Blends both rankings, but still admits by similarity.</dd><dt>state_hybrid</dt><dd>Same cutoff as hybrid. Saved state only changes the order.</dd></dl><small>Method names from the code.</small></figure>

## Emotion

What happens if the same memory comes up twice? In an offline experiment inside Mind, recall briefly changes a fast reaction. Mood follows more slowly. Repeating a cue refreshes the effect, which fades over time and has an upper limit. This lets me study repetition without letting a single memory amplify itself indefinitely.

<figure class="flow plot"><figcaption>One memory recalled four times, four minutes apart</figcaption><svg viewBox="0 0 640 202" role="img" aria-label="Line chart. When effects stack, each recall climbs higher than the last. When refreshed and capped, every recall returns to the same level, then fades."><path class="axis" d="M0 200H640"/><path class="loose" d="M0 113 32 134 64 150 64 63 96 96 128 121 128 34 160 74 192 105 192 18 224 62 256 95 288 121 320 140 352 154 384 165 416 174 448 180 480 185 512 189 544 191 576 193 608 195 640 196"/><path class="held" d="M0 113 32 134 64 150 64 113 96 134 128 150 128 113 160 134 192 150 192 113 224 134 256 150 288 162 320 171 352 178 384 184 416 187 448 191 480 193 512 195 544 196 576 197 608 198 640 198"/></svg><p><span>Effects allowed to stack</span><span>Refreshed and capped</span></p><small>Strength of the replayed reaction over 40 minutes. Output of the offline simulation with its trial settings.</small></figure>

## State

A change in mood should leave a goal’s priority alone. State keeps separate, versioned snapshots for goals, beliefs, relationships and emotion. Each update produces a new snapshot for one area. The decision code can then compare actions against the same set of goals.

<figure class="flow"><figcaption>Each area has its own snapshot</figcaption><dl><dt>evidence</dt><dd>Items and their sources, including retractions</dd><dt>belief</dt><dd>Stances, one per proposition</dd><dt>affect</dt><dd>Mood and how many appraisals shaped it</dd><dt>goal</dt><dd>Status and priority</dd><dt>relationship</dt><dd>Trust toward another person</dd></dl><small>Snapshot names from the code.</small></figure>

## Arbitrate

Several actions may fit a goal, including asking for more information or waiting. This baseline merges equivalent proposals and rules out ineligible ones before scoring the rest. A strong match can’t override a veto. The recommendation comes with a record of how it won. So far only tests call this module. The live agent runs without it.

<figure class="flow"><figcaption>How candidates are narrowed</figcaption><dl><dt class="plain">Merge</dt><dd>Equivalent proposals count once.</dd><dt class="plain">Veto</dt><dd>Stale, ineligible or too weak. No score can undo it.</dd><dt class="plain">Score</dt><dd>Goal fit, commitments, confidence, reversibility and cost</dd><dt class="plain">Recommend</dt><dd>Act, seek information, wait or defer</dd></dl></figure>

## Express

Which parts of a proposed statement can be shared? Express keeps the supporting evidence private and defines a separate public version of a claim. An earlier prototype checked candidate replies before sending them, but paraphrases could slip past its word checks. How to steer the model away from disclosures remains an open question.

<figure class="flow pair"><figcaption>What stays inside, and what a public claim carries</figcaption><div><b>Private</b><code>grounding_ref</code><code>contradicting_stance</code><code>framing</code><code>scope</code><code>parent_act_ref</code></div><div><b>Public</b><code>content</code><code>act_kind</code><code>author_ref</code><code>intended_audience</code><code>corrects / retracts</code></div><small>A selection of field names from the code.</small></figure>

## World

An agent can propose an action. Only the simulator can say whether it happened. In this small test world, the interface fixes who is acting, checks the proposal and returns an outcome or a rejection. The runtime can use that result as a fresh observation.

<figure class="flow"><figcaption>Only the world can report success</figcaption><dl><dt>committed</dt><dd>It happened.</dd><dt>rejected</dt><dd>It didn’t, and here is the reason. A missing target or unmet condition may be worth retrying. A mismatched actor never is.</dd><dt>failed / cancelled</dt><dd>The attempt ended without success.</dd><dt>in_progress</dt><dd>No result yet</dd></dl><small>Status names from the code.</small></figure>

## LLM

The runtime and Interp use one interface for model requests. A test backend lets me check how both handle failures. For experiments with Gemma, optional control vectors change internal activations without adding mood instructions to the prompt. Steering defaults to off. The server version I used loads vectors at startup, so changing them requires a restart.

<figure class="flow"><figcaption>One interface, two backends</figcaption><dl><dt class="plain">llama-server</dt><dd>Runs the real model</dd><dt class="plain">Test backend</dt><dd>Returns results without a model, so I can check how callers behave</dd></dl></figure>

## Core

To replay a decision, the modules need to agree on the event and its timing. Core gives them shared record formats, typed identifiers and clocks I can advance by hand in tests. It also replaces private error details with fixed diagnostic messages.

<figure class="flow"><figcaption>An observation keeps three different times</figcaption><dl><dt>occurred_at</dt><dd>When it happened</dd><dt>delivered_at</dt><dd>When it reached the agent</dd><dt>recorded_at</dt><dd>When it was saved</dd></dl><small>Field names from the code.</small></figure>
