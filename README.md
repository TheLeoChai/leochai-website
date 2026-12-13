# Leo Chai’s website

The source of [www.leochai.com](https://www.leochai.com/), a static Astro site in English and Simplified Chinese. It has Home, Projects, Blog, Recipes, Ask me and AI Simulation (the little-world folder). Recipes appears once `content/recipes/` has a recipe.

## Local development

Use Node 22.23.1 and npm 10 or compatible versions. In PowerShell use npm.cmd if script execution is restricted.

```sh
npm ci
npm run dev
```

Open the local URL printed by Astro. English starts at / and Simplified Chinese at /zh/.

```sh
npm test
```

`npm test` runs the type check, the unit and integration tests, and three builds (preview, root, and root with PUBLIC_INDEXING=true) into `.build/`, never `site/`. Each build is checked for broken links, duplicate IDs, missing alt text and titles, page weight, noindex or indexing, canonical, hreflang and JSON-LD, sitemap, RSS, llms.txt and Markdown agreement, and a privacy scan. See `tests/built/checks.mjs`.

```sh
npm run build:preview
node scripts/review.mjs --preview
npm run build
node scripts/review.mjs
```

These builds replace site/. The preview uses /leochai-website/ and the root build uses /. The Home review uses headless Edge and local files. See .review/phase2/ for screenshots. A missing Markdown warning is expected for an empty collection.

## Editing

- src/pages/[...lang]/ holds localized routes. src/layouts/Shell.astro supplies navigation, metadata and the footer. src/lib/routes.ts handles prefixes.
- src/features/home/ holds public résumé content and project highlights. See [the design system](DESIGN.md).
- [Markdown instructions](content/README.md) and src/content.config.ts define projects, blog, recipes and notes. Keep original research outside this repository.
- public/ contains files copied unchanged, including CNAME and .nojekyll. assets/world/ and vendor/little-world/ retain the art and licences. See [credits](ART-CREDITS.md).
- services/ is separate from the static frontend.

## Publishing

`./scripts/publish.sh` runs `npm test`, builds with indexing on and updates the gh-pages branch, which GitHub Pages serves at www.leochai.com. Other builds stay noindex.

PUBLIC_CHAT_ENDPOINT connects the chat on Ask me. See [the endpoint contract](docs/chat-endpoint.md). Everything prefixed PUBLIC_ reaches the browser, so never put credentials there.
