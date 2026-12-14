# Ambrizal's Personal Website v6

A personal blogging platform and portfolio website built with **Nuxt 3**, deployed as a **fully static site**. All content lives in git-tracked markdown files (via `@nuxt/content`), rendered server-side at build time. There is no database, no API server, and no admin panel — content is published by editing markdown and redeploying.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Nuxt 3](https://nuxt.com/) (static generation via `nuxt generate`) |
| Content | [@nuxt/content](https://content.nuxt.com/) v2 (markdown + YAML frontmatter) |
| UI Library | [@nuxt/ui](https://ui.nuxt.com/) (Tailwind CSS) |
| Syntax highlighting | Shiki (bundled with `@nuxt/content`) |
| Comments | [Disqus](https://disqus.com/) (`nuxt-disqus`) |
| Image CDN | Self-hosted via `/ias/*` (copied from the old `storage/` directory) |
| Analytics | Google Analytics (`nuxt-gtag`, ID: `G-DTD922V4TP`) |
| Ads | Google AdSense (`@nuxtjs/google-adsense`, ID: `ca-pub-6932222478244321`) |
| SEO | `nuxt-schema-org`, `nuxt-og-image`, `@nuxtjs/sitemap` |

## Architecture Overview

```
Markdown files (git-tracked)
  content/articles/*.md
  content/pages/*.md
         │
         ▼  nuxt generate (build-time)
┌────────────────────────────────┐
│   @nuxt/content (queryContent) │
│   → server-side markdown       │
│   → TOC (doc.body.toc)         │
│   → Shiki syntax highlighting  │
│   → prerendered HTML pages     │
└────────────────────────────────┘
         │
         ▼
   .output/public   (pure static files)
   ├── /             (home)
   ├── /blog         (article listing, client-side search + pagination)
   ├── /blog/<slug>  (article)
   ├── /p/<slug>     (custom pages)
   ├── /ias/**       (assets copied from storage/)
   ├── /404.html
   ├── /sitemap.xml
   └── __og-image__/ (prerendered Open Graph images)
         │
         ▼
   any static host (nginx / Netlify / Cloudflare Pages / S3)
```

## Directory Structure

```
.
├── app.vue                      # Root component
├── error.vue                    # 404 / error page
├── nuxt.config.ts               # Nuxt configuration + build-time route generation
├── package.json
├── nginx.conf                   # nginx config for Docker deployment
├── Dockerfile                   # Multi-stage: nuxt generate → nginx:alpine
├── docker-compose.yml
├── .env.example                 # NUXT_PUBLIC_APP_URL / NUXT_PUBLIC_ASSET_URL
├── assets/
│   ├── css/                     # blog.css (content typography), reset-disqus.css
│   └── image/                   # Static images (logo, home background)
├── components/
│   ├── content/
│   │   ├── ProseImg.vue         # Overrides MDC image → adds data-zoomable
│   │   └── ContentTocItem.vue   # Recursive TOC item
│   ├── ContentToc.vue           # Table of contents from doc.body.toc
│   ├── molecule/                # CompTitle, LinkListItem
│   ├── organism/
│   │   └── BlogCard.vue         # Blog post card
│   └── OgImage/
│       └── OgDefault.vue        # Open Graph image template
├── constant/
│   └── header.ts                # Navigation menus (web + social) + resume link
├── content/                     # ← all site content lives here
│   ├── articles/<slug>.md       # Blog posts (filename == URL slug)
│   └── pages/<slug>.md          # Custom pages (e.g. project, about)
├── layouts/
│   └── default.vue              # Main site layout (sidebar + content)
├── pages/
│   ├── index.vue                # Home page (latest 2 articles)
│   ├── blog/
│   │   ├── index.vue            # Blog listing (client-side search + pagination)
│   │   └── [slug].vue           # Single blog post (ContentRenderer + Disqus)
│   └── p/
│       └── [slug].vue           # Custom page
├── plugins/                     # (removed — no tRPC client anymore)
├── providers/
│   └── image.ts                 # Custom Nuxt Image provider ("localEnhance")
├── public/                      # Static assets (favicons, ads.txt, _redirects)
│   └── ias/                     # ← copied from the old storage/ directory
├── scripts/
│   └── export-db.ts             # One-time MySQL → markdown export tool
├── types/
│   └── content.ts               # TOC type definitions
└── utils/
    └── format.ts                # date / slug formatting helpers
```

## How Content Works

**Content is plain markdown files.** Publishing = editing a markdown file and redeploying.

### Blog posts — `content/articles/<slug>.md`

```markdown
---
title: Hello World
description: SEO description / excerpt
date: 2023-05-26T12:00:00.000Z
updatedAt: 2024-01-02T09:00:00.000Z
cover: cover-123.jpg
thumbnail: thumb-123.jpg
published: true
tags:
  - nuxt
---
# Markdown body here
```

- Filename is the URL slug → `/blog/hello-world`.
- `published: false` files stay in the repo (drafts) but are excluded from the
  blog listing, prerender routes and sitemap.
- Images referenced in the body use absolute `/ias/...` URLs.

### Custom pages — `content/pages/<slug>.md`

Same frontmatter minus `cover`/`thumbnail`/`tags`. A `project.md` file →
`/p/project`.

## Migrating From the Old (Database) Version

The one-time export is done with `scripts/export-db.ts` (already run; the result is committed under `content/` and `public/ias/`):

```bash
# DATABASE_* point at the old MariaDB; CDN_DIR defaults to ~/Downloads/admin/public_html/cdn
DATABASE_HOST=127.0.0.1 DATABASE_NAME=my-site DATABASE_USER=root DATABASE_PASSWORD=... \
  node scripts/export-db.ts
```

What it does:

- Writes `content/articles/*.md` + `content/pages/*.md` from the `articles`/`pages` tables (filename == slug, frontmatter mirrors the columns).
- Copies only `cover/`, `thumbnails/`, `posts/`, `img/` and the OG logo from the old CDN into `public/ias/` (the CDN also holds unrelated `bbd/` files that must not be shipped).
- Rewrites body URLs: `https://cbs.ambrizal.net/{posts,img}/…` → `/ias/…`, and `/blog/read/<slug>` → `/blog/<slug>`.
- Drops `cover`/`thumbnail` frontmatter when the file does not exist, and prints a summary (counts, slug collisions, missing assets).

Known gaps carried over from production (files were already missing on the old CDN): 5 `tumblr_inline_*` images in `review-flash-plus-2` and one `IMG_20171125_120908` image.

> `mysql2` stays a devDependency only for this tool. Remove it (and the `export:db` script) once you no longer need to re-run the export.

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Setup

```bash
# 1. Clone the repository
git clone <repo-url>
cd personal-v5

# 2. Install dependencies
npm install

# 3. (First time only) Export your database content + assets, see above

# 4. Configure public URLs
cp .env.example .env
# Edit NUXT_PUBLIC_APP_URL / NUXT_PUBLIC_ASSET_URL

# 5. Start the development server
npm run dev
```

The development server starts on `http://localhost:3000`.

### Build

```bash
# Generate the static site into .output/public
npm run generate

# Preview the generated output
npx serve .output/public
```

## Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `nuxt dev` | Start development server |
| `build` | `nuxt build` | Build SSR bundle (not used for deployment) |
| `generate` | `nuxt generate` | Generate the static site |
| `preview` | `nuxt preview` | Preview the Nitro server output |
| `export:db` | `node --env-file=.env scripts/export-db.ts` | One-time MySQL → markdown export |

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NUXT_PUBLIC_APP_URL` | Yes (prod) | Public site URL — used for canonical, OG, schema.org, sitemap |
| `NUXT_PUBLIC_ASSET_URL` | Yes (prod) | Absolute base URL for `/ias/*` assets (e.g. `https://ambrizal.net/ias`) |

These values are **inlined at build time** (`nuxt generate`), so they must be
set during the build, not at runtime. The Dockerfile accepts them as build args.

## Deployment

### Docker (nginx)

```bash
docker compose build
docker compose up -d
```

The image runs nginx serving the prerendered `.output/public` directory.
`nginx.conf` handles:
- 301 redirects from legacy `/blog/read/<slug>` → `/blog/<slug>` (preserves
  existing Disqus threads)
- 301 `/sitemap` → `/sitemap.xml`
- hard 404s → `/404.html`
- immutable caching for hashed assets

### GitHub Pages

`.github/workflows/pages.yml` builds and publishes the site with GitHub Actions:

- **Push to `main`:** `npm ci` + `npm run generate`, then deploy to GitHub Pages.
- **Pull requests:** build only, to check the site still generates (no deploy).

One-time setup: **Settings > Pages > Build and deployment > Source = "GitHub Actions"**, then attach your
custom domain in the same page.

GitHub Pages ignores `public/_redirects`, so after the build `scripts/legacy-redirects.mjs` writes static
redirect pages for `/blog/read/<slug>` → `/blog/<slug>` and `/sitemap` → `/sitemap.xml`
(meta refresh + canonical link). Unknown URLs get the prerendered `404.html`.

Optional repository variables (**Settings > Secrets and variables > Actions > Variables**):

| Variable | Purpose |
|----------|---------|
| `NUXT_PUBLIC_APP_URL` | Public site URL, e.g. `https://ambrizal.net` for a custom domain. Defaults to `https://<owner>.github.io`. Baked into canonical URLs, hreflang and the sitemap. |
| `NUXT_PUBLIC_ASSET_URL` | Asset base URL; defaults to `<NUXT_PUBLIC_APP_URL>/ias`. |

The site uses root-absolute links, so serve it from the root of a domain (a custom domain, or a repo named
`<owner>.github.io`), not from `https://<owner>.github.io/<repo>/`.

### Any static host

The whole of `.output/public` is portable. On Netlify / Cloudflare Pages the
same redirects are provided via `public/_redirects`:

```
/blog/read/*  /blog/:splat  301
/sitemap  /sitemap.xml  301
```

## SEO & Metadata

- Canonical URLs, Open Graph tags, schema.org `Article`/`WebPage` JSON-LD are
  set per page from content frontmatter.
- Open Graph images are prerendered at build time (`__og-image__/*.png`) using
  `components/OgImage/OgDefault.vue`.
- The XML sitemap is generated from the static routes + content frontmatter
  (`nuxt.config.ts` `sitemap.urls`).

## Notes / Technical Debt

- `migration-into-go.md` (root) is superseded by this migration; deletion is
  left to the owner's discretion.
- Blog search + pagination are client-side over preloaded article metadata —
  fine for a personal blog, but won't scale to tens of thousands of posts.
- The sidebar "Komentar Terakhir" (recent Disqus comments) was dropped; per-post
  Disqus threads are preserved via the legacy thread URL
  `https://ambrizal.net/blog/read/<slug>`.
- `package.json` pins Nuxt `3.15.2` and overrides `tailwindcss` to `3.4.1`
  (compatibility with `@nuxt/ui` 2.x and the prerendered Shiki/OG pipeline).
