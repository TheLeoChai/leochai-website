# OpenProjects

Coding agents from different providers can review a plan together and work from the same project notes.

[Web version](https://theleochai.github.io/leochai-website/projects/openprojects/)

A plan is cheapest to fix while it’s still being written. I built Agent Hub so a coding assistant could ask another company’s agent to criticize a draft, then keep questioning it in the same session. Longer tasks could run on their own and wake the assistant when they finished.

OpenProjects is the public version of that tool.

## One set of project instructions

A command-line assistant sends a question or delegates a task through the Model Context Protocol (MCP). The hub starts a worker in the project, where it reads the same `AGENTS.md` and `knowledge/` folder as the host. No provider needs its own copy of the rules, so the copies can’t drift apart.

Each provider uses its own sign-in. The hub keeps run state on the local machine and returns the result to the caller.

## Reading a command before it runs

Agents run shell commands, and some of those shouldn’t go through unread. An optional set of rules checks each command first. It looks inside scripts and quotes, so wrapping a risky command in another one doesn’t hide it.

**What the rules said**

- `npm test`: Runs
- `git push origin search-fix`: Asks the lead agent
- `bash -c "cd web && git push --force origin main"`: Asks a person
- `git commit -m "never git push --force origin main"`: Runs. The words are only in the message.
- `cat ~/.codex/auth.json`: Refused, because that file holds a login

Output of [src/policy/evaluate.ts](https://github.com/TheLeoChai/openprojects/blob/b7dc9aba0cd89beeed2339e7857c9d65eba273bc/src/policy/evaluate.ts). The commands were checked, not run.

## What has been checked

Every command-line tool starts sessions and handles sign-in in its own way. The public documentation says which ones I’ve run and which only have code.

**Status in version 1.0**

- **Claude Code, Codex, Antigravity**: Checked live, both as the host and as the worker
- **Cursor, Gemini CLI**: Code exists, not tested yet

From the public README.

## Cleaning up after a crash

If the hub is killed outright, the agents it started can keep running. The next hub to start reads the ownership records and has to decide what each leftover process is. A process number isn’t proof, because the system may have given that number to something else.

**What the next hub does**

- **Proven orphan**: Stops it and everything it started
- **Already gone**: Clears the record
- **Number reused**: Leaves the new process alone and clears the record
- **Owned by a running hub**: Leaves it alone
- **Can’t be proven**: Reports it and stops nothing

From [src/adapter-owners.ts](https://github.com/TheLeoChai/openprojects/blob/b7dc9aba0cd89beeed2339e7857c9d65eba273bc/src/adapter-owners.ts).
