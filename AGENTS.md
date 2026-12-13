# Working on Leo Chai’s website

Read [DESIGN.md](DESIGN.md) before frontend work. This repository is public: keep planning notes, infrastructure details and private names out of it. Lead with software, AI systems and agent automation. Keep the approved navigation and typography. Use only genuine project media or accurate diagrams. Keep keyboard imagery off Home and never create substitute renders. AI Simulation (the little-world folder) has its own tab.

## Scope and evidence

- Work locally in your assigned worktree. The orchestrator manages page branches and merges.
- Remaining work uses Claude agents: Opus for anything visible, Sonnet for non-visual tasks.
- Use the supplied research with EDITORIAL.md taking priority. Keep unconfirmed claims, private evidence and identifying details out of public files. Label hardware CAD renders.
- Write source in src/, Markdown in content/ and public assets in public/. Keep licensed art and attribution. Never edit generated site/ directly. GitHub Pages serves static files only.
- Run npm run check, npm run build:preview and npm run build. Exercise both locales, keyboard, reduced motion and no-script reading. Inspect 390, 768 and 1440 px for visible changes.

## Boundaries

Never commit secrets, credentials, tokens or .env files. Use .env.example with placeholders. Everything prefixed PUBLIC_ can reach the browser.

Publish with scripts/publish.sh, only with Leo’s approval. Never force-push main or gh-pages. Keep public/CNAME (www.leochai.com) and public/.nojekyll. Do not use GitHub Actions.

Record hosting decisions in services/README.md before building a backend. Each demo in services/ needs a README covering purpose, local setup, hosting and public URL if live. Link it from the authored frontend.
