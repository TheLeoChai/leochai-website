---
title: "Two implementations, one set of callers"
summary: "Existing callers depended on tool names as well as behavior."
lang: en
date: "2026-12-02"
project: mcp-browser
---

I merged the QA implementation into the main server and kept the extra test features optional. Renaming or dropping tools would affect existing callers, so those changes stayed in a separate proposal.
