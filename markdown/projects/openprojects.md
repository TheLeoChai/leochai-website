# OpenProjects

Coding agents from different providers can review a plan together and work from the same project notes.

[Web version](https://theleochai.github.io/leochai-website/projects/openprojects/)

I built Agent Hub to get a second opinion while a coding assistant was still drafting a plan. If the reviewer spotted a problem, the assistant could ask a follow-up in the same session. Longer tasks could run separately and wake the assistant when they finished.

## One set of project instructions

OpenProjects is the public successor to that private tool. A command-line assistant sends a question or delegates a task through the Model Context Protocol (MCP). The hub starts a worker in the project, where it can read the same `AGENTS.md` and `knowledge/` folder as the host. That keeps separate copies of the instructions from drifting apart.

Each provider uses its own sign-in. The hub keeps run state locally and returns the result to the caller.

## Where the providers differ

Each command-line tool has its own way of starting a session and handling sign-in. I documented which host and worker combinations had live checks in version 1.0, including checks involving Claude Code, Codex and Antigravity. The public README includes a usage example and a link to the npm package.
