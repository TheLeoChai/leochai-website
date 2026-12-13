---
title: "OpenProjects"
summary: "Coding agents from different providers can review a plan together and work from the same project notes."
lang: en
types: ["ai","software"]
start: "2026-08"
end: "ongoing"
stack: ["TypeScript","Node.js","Model Context Protocol","Agent Client Protocol"]
demo:
  label: View source on GitHub
  href: https://github.com/TheLeoChai/openprojects
---

A plan is cheapest to fix while it’s still being written. I built Agent Hub so a coding assistant could ask another company’s agent to criticize a draft, then keep questioning it in the same session. Longer tasks could run on their own and wake the assistant when they finished.

OpenProjects is the public version of that tool.

## One set of project instructions

A command-line assistant sends a question or delegates a task through the Model Context Protocol (MCP). The hub starts a worker in the project, where it reads the same `AGENTS.md` and `knowledge/` folder as the host. No provider needs its own copy of the rules, so the copies can’t drift apart.

Each provider uses its own sign-in. The hub keeps run state on the local machine and returns the result to the caller.

## Reading a command before it runs

Agents run shell commands, and some of those shouldn’t go through unread. An optional set of rules checks each command first. It looks inside scripts and quotes, so wrapping a risky command in another one doesn’t hide it.

<figure class="flow"><figcaption>What the rules said</figcaption><dl><dt>npm test</dt><dd>Runs</dd><dt>git push origin search-fix</dt><dd>Asks the lead agent</dd><dt>bash -c "cd web &amp;&amp; git push --force origin main"</dt><dd>Asks a person</dd><dt>git commit -m "never git push --force origin main"</dt><dd>Runs. The words are only in the message.</dd><dt>cat ~/.codex/auth.json</dt><dd>Refused, because that file holds a login</dd></dl><small>Output of <a href="https://github.com/TheLeoChai/openprojects/blob/b7dc9aba0cd89beeed2339e7857c9d65eba273bc/src/policy/evaluate.ts">src/policy/evaluate.ts</a>. The commands were checked, not run.</small></figure>

## What has been checked

Every command-line tool starts sessions and handles sign-in in its own way. The public documentation says which ones I’ve run and which only have code.

<figure class="flow"><figcaption>Status in version 1.0</figcaption><dl><dt class="plain">Claude Code, Codex, Antigravity</dt><dd>Checked live, both as the host and as the worker</dd><dt class="plain">Cursor, Gemini CLI</dt><dd>Code exists, not tested yet</dd></dl><small>From the public README.</small></figure>

## Cleaning up after a crash

If the hub is killed outright, the agents it started can keep running. The next hub to start reads the ownership records and has to decide what each leftover process is. A process number isn’t proof, because the system may have given that number to something else.

<figure class="flow"><figcaption>What the next hub does</figcaption><dl><dt class="plain">Proven orphan</dt><dd>Stops it and everything it started</dd><dt class="plain">Already gone</dt><dd>Clears the record</dd><dt class="plain">Number reused</dt><dd>Leaves the new process alone and clears the record</dd><dt class="plain">Owned by a running hub</dt><dd>Leaves it alone</dd><dt class="plain">Can’t be proven</dt><dd>Reports it and stops nothing</dd></dl><small>From <a href="https://github.com/TheLeoChai/openprojects/blob/b7dc9aba0cd89beeed2339e7857c9d65eba273bc/src/adapter-owners.ts">src/adapter-owners.ts</a>.</small></figure>
