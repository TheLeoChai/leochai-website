# MCP Browser

One Python server for inspecting a page in Edge and repeating the same browser checks after a change.

[Web version](https://theleochai.github.io/leochai-website/projects/mcp-browser/)

I merged two versions of a browser tool so an agent could investigate a page and run a repeatable test through the same MCP server. The December milestone records that merge. The browser code already existed by then.

## From inspection to a repeatable check

The server controls Edge through the Chrome DevTools Protocol. An agent can inspect a page snapshot, interact with elements and check the console or network traffic.

For a check worth repeating, a YAML file lists the actions and what should be true afterward. The runner returns a JSON report with any screenshots. Tests can also request an isolated browser context or record coverage.

The project includes local test pages and a short flow for checking a public page.
