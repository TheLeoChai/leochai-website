# Backend demo services

Live, testable demos of Leo's side projects, reachable from the main site. One folder per service, each independently deployable.

## Hosting decision (made 2026-09)

Self-hosted containers behind Caddy with automatic TLS. The public entrypoint is
`https://api.leochai.com`.

## Status

- **Personal API** — live at https://api.leochai.com (FastAPI, `/docs` open,
  `GET/POST /api/posts`), backed by postgres + redis + worker containers.
  See [personal-api](personal-api/README.md).

## Conventions

- Folder per service: `services/<name>/`
- Each service README must state: what it demos, how to run locally, where it's hosted, public URL
- The main site (`site/`) links to each live demo
