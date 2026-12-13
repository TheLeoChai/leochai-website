# Adding a post or recipe

Add one Markdown file with a short lowercase filename such as `my-title.md`. The filename becomes the URL. Replace the placeholders below, including the date. Every file in the collection folders goes into the build, so a file you are not ready to publish needs a name starting with `_`, such as `_my-title.md`. The build skips it. A folder starting with `_` is skipped too.

## Blog

Save in `content/blog/`.

```md
---
title: "Post title"
summary: "A sentence for the index and article introduction."
date: YYYY-MM-DD
category: "Topic"
---

Write the article here. Start sections with ## headings.
```

To add a picture to a post, put the file in `public/reading/` and write `![Describe the picture](/reading/name.webp)` in the article. Pictures in posts show on the live site but not on the draft preview path.

## Recipe

Save in `content/recipes/`.

```md
---
title: "Dish name"
summary: "A short description of the dish."
date: YYYY-MM-DD
servings: 2
photos:
  - kind: image
    src: /reading/dish.webp
    alt: "Describe the finished dish."
ingredients:
  - "Quantity and ingredient"
steps:
  - "First instruction"
---

Optional notes go here.
```

Copy your cleared photo into `public/reading/` under the name used in `src`. Omit the photos field if you have none. Repeat the list items for additional photos, ingredients and steps. Use site paths without the preview prefix.

## Chinese version

Add the same filename under the collection's `zh/` folder, for example `content/blog/zh/my-title.md`, with the line `lang: zh` below `summary`. The build stops with a message if `zh/` and `lang: zh` do not go together. Until a translation exists, the Chinese index links to the English entry.

## Check it

Write the date as `YYYY-MM-DD`, for example `2026-12-01`. If a field is missing or wrong, the build stops and names the file and the line to add. Fix that line and run it again.

Run `npm run dev` for local review and check the recipe in print preview. Run `npm test` before handoff. It builds the draft and the launch version, then checks that every link and photo exists, images have alt text, the feeds and sitemap list the new page, and nothing private is in the output. Nothing here deploys.
