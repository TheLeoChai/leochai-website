# personal-api

Live content API for leochai.com — serves posts and photo albums to the site,
plus a run log. It runs behind `https://api.leochai.com`.

**Code repo: [TheLeoChai/personal-api](https://github.com/TheLeoChai/personal-api)**
holds the
code, dev compose and deploy runbook. This folder
keeps the contract snapshot + entry for the site's services list.

## What it demos

A personal content API: markdown posts (CRUD, slug-addressed), photo albums
with photos, and a run endpoint. Write endpoints require bearer auth;
reads are open.

## Public URL

- Base: **https://api.leochai.com**
- Interactive docs: https://api.leochai.com/docs (OpenAPI 3.1)
- Contract snapshot: [`openapi.json`](./openapi.json) (captured 2026-09-10)

Known surface: `GET/POST /api/posts`, `GET/PUT/DELETE /api/posts/{slug}`,
`GET/POST /api/albums`, `POST /api/albums/{album_id}/photos`, `POST /api/run`.

## Where it's hosted

A self-hosted Docker stack: Caddy for TLS, FastAPI, Postgres, Redis and a worker.

## How to run locally and deploy

See the [personal-api](https://github.com/TheLeoChai/personal-api) repository.
