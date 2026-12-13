---
title: "MCP Browser"
summary: "One Python server for inspecting a page in Edge and repeating the same browser checks after a change."
lang: en
types: ["software","web"]
start: "2026-12"
end: "2026-12"
stack: ["Python","Microsoft Edge","Chrome DevTools Protocol","Model Context Protocol","YAML"]
---

I had two overlapping versions of one browser tool. One was for exploring a page, the other for testing it. I merged them so an agent can look into a problem and then turn what it found into a check it can run again.

The December date marks that merge. The browser code already existed by then.

## What an agent can do with it

The server controls Edge through the Chrome DevTools Protocol. An agent can inspect a page snapshot, interact with elements and check the console or network traffic.

For a check worth repeating, a YAML file lists the actions and what should be true afterward. The runner returns a JSON report with any screenshots. Tests can also request an isolated browser context or record coverage.

The project includes local test pages and a short flow for checking a public page.
