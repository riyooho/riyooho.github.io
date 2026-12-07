# riyooho.github.io

Personal site of Wahyu Satrio Nugroho: a one-screen dashboard home page, articles, and project case studies shown as slide decks. Live at https://riyooho.github.io.

[![Deploy](https://github.com/riyooho/riyooho.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/riyooho/riyooho.github.io/actions/workflows/deploy.yml)

## Stack

- Astro 4 (static output), content collections for articles and projects
- Plain CSS (`src/styles/dashboard.css`, `src/styles/detail.css`) and small vanilla JS modules in `src/scripts/`
- Tailwind 3 only for the three older pages (blog list, project list, contact)
- Tests with Node's built-in runner (`node --test`)
- Deployed to GitHub Pages by GitHub Actions (`.github/workflows/deploy.yml`)

## Run it

```
npm ci
npm run dev       # local site at http://localhost:4321
npm test          # unit tests and source checks
npm run build     # static site into dist/
```

Needs Node 20 or newer. Pull requests run the tests and the build. A push to `main` also deploys.

## Add an article

Create `src/content/blog/<slug>.md`:

```
---
title: "Article title"
description: "One or two sentences."
pubDate: 2026-05-01
category: "Personal"
tags: ["Career"]
readingTime: 3
featured: true     # shows it in "Selected writing" on the home page
lang: en           # language of the text, for example id
---
```

## Add a project (case study)

Create `src/content/projects/<slug>.md`. A project can be plain text (the markdown body is the case study) or a slide deck:

```
---
title: "Project title"
category: "Supply chain"
description: "One line: problem to result."
stack: ["Excel", "SQL"]
metrics:
  - { label: "late orders", value: "-30%" }
featured: true     # shows it in the Projects box on the home page
year: 2025
role: "analyst and project manager"
anonymized: true   # only after client names, logos and sensitive numbers are removed
pdf: "/decks/<slug>/deck.pdf"      # optional
slides:            # 1 to 5 slides; when present, the markdown body is not shown
  - image: "/decks/<slug>/slide-1.webp"   # 16:9, 1600 x 900, about 150 KB
    alt: "What the slide shows, in one or two sentences"   # required
    title: "Title"
    notes:         # up to 3 per slide
      - { label: "Context", text: "...", tone: "problem" }   # tone: problem or result, optional
---
```

Put the slide images in `public/decks/<slug>/`. Until a project is marked `featured`, the home page shows labelled placeholders.

## Check the layout

The home page must not scroll or overflow at 1280x720, 1366x650, 1440x860 and 1920x1080. `scripts/check-layout.js` is a console snippet that measures this; paste it in the browser console on the home page.

## Design notes

Specs and plans are in `docs/superpowers/` (`specs/` for the design, `plans/` for the build steps, `specs/assets/` for the prototypes).
