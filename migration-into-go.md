# Migration Plan: Nuxt 3 → Go + Fiber

## Objective

Migrate the personal blogging platform from Nuxt 3 (Vue SSR + client rehydration) to a Go-based server-side rendered (SSR) application using Fiber, with **zero client-side rendering for navigation** and **server-side markdown rendering only**.

---

## 1. Proposed Target Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| HTTP Framework | [Fiber v2](https://docs.gofiber.io/) | Express-like API, built on fasthttp, high performance, large ecosystem |
| Template Engine | [Templ](https://templ.guide/) | Type-safe Go templates compiled to Go code; component-based (like Vue SFCs); full IDE support (LSP, autocomplete); works natively with Tailwind CSS |
| CSS Framework | [Tailwind CSS](https://tailwindcss.com/) | Already in use; compiled to static CSS via CLI (`npx tailwindcss -i input.css -o static/css/styles.css --watch`) |
| Database | [MySQL](https://www.mysql.com/) + [sqlc](https://sqlc.dev/) (recommended) or [GORM](https://gorm.io/) | sqlc generates type-safe Go code from SQL queries; GORM if you prefer a full ORM like Drizzle |
| Markdown | [Goldmark](https://github.com/yuin/goldmark) + [Chroma](https://github.com/alecthomas/chroma) | Goldmark is the fastest CommonMark-compliant parser for Go; Chroma does server-side syntax highlighting (no client JS needed) |
| Auth | [golang-jwt/jwt](https://github.com/golang-jwt/jwt) + [Argon2](https://github.com/alexedwards/argon2id) | Same concepts as current Nuxt setup, translated to Go |
| DOM Interactivity | [Alpine.js](https://alpinejs.dev/) | Lightweight (14 KB minified) for theme toggle, mobile menu, TOC toggle, copy-to-clipboard, form interactions — no HTMX, no full JS framework |
| Migrations | [golang-migrate/migrate](https://github.com/golang-migrate/migrate) | SQL-based migration tool; keeps existing MySQL migration files usable |
| Image Processing | [imaging](https://github.com/disintegration/imaging) or [libvips](https://github.com/davidbyttow/govips) | Replace sharp; imaging is pure Go, govips is faster via C bindings |
| Build | Single Go binary + multi-stage Dockerfile | ~15MB final image, no Node.js runtime in production |

---

## 2. Architecture Comparison

### Current (Nuxt 3)

```
Browser
  │
  ├── Nuxt SSR fetches markdown from DB via tRPC
  ├── Sends HTML + Vue JS bundle to browser
  │
  └── Client Hydration
        ├── md-editor-v3 (client) renders markdown → HTML
        ├── tocbot generates TOC (client)
        ├── medium-zoom for images (client)
        └── Disqus loads (client)
```

### Target (Go + Fiber)

```
Browser
  │
  ├── Go server fetches markdown from DB
  ├── Goldmark renders markdown → HTML (server-side)
  ├── Chroma highlights code blocks (server-side)
  ├── Templ renders final HTML with TOC already injected
  └── Sends complete HTML (no client hydration needed)
        ├── Alpine.js for theme toggle, mobile menu, TOC expand/collapse
        └── Disqus loads (client, unavoidable)
```

**Key difference:** Markdown rendering moves entirely to the server. The browser receives fully rendered HTML on every page load. No Vue bundle, no client-side rehydration, no client-side navigation.

---

## 3. Route Mapping (Nuxt → Go)

### Public Routes

| Nuxt Route | Go Route | Handler | Description |
|-----------|----------|---------|-------------|
| `/` | `GET /` | `handlers.Home` | Home page (hero, recent posts) |
| `/blog` | `GET /blog` | `handlers.BlogList` | Blog listing with pagination + search |
| `/blog/[slug]` | `GET /blog/:slug` | `handlers.BlogRead` | Single blog post |
| `/p/[slug]` | `GET /p/:slug` | `handlers.PageRead` | Custom page (project, about) |
| `/ias/*` | `GET /ias/:slug*` | `handlers.StaticFile` | Serve files from `storage/` directory |

### Admin Routes

| Nuxt Route | Go Route | Handler | Description |
|-----------|----------|---------|-------------|
| `/dapl/login` | `GET /admin/login` | `handlers.LoginPage` | Login form page |
| — | `POST /admin/login` | `handlers.LoginSubmit` | Authenticate user |
| `/dap` | `GET /admin` | `handlers.Dashboard` | Admin dashboard landing |
| `/dap/blog` | `GET /admin/blog` | `handlers.AdminBlogList` | List all articles |
| `/dap/blog/create` | `GET /admin/blog/create` | `handlers.BlogCreatePage` | Create article form |
| — | `POST /admin/blog` | `handlers.BlogCreateSubmit` | Create article (with image upload) |
| `/dap/blog/[slug]` | `GET /admin/blog/:id` | `handlers.BlogEditPage` | Edit article form |
| — | `PUT /admin/blog/:id` | `handlers.BlogUpdate` | Update article |
| — | `DELETE /admin/blog/:id` | `handlers.BlogDelete` | Delete article |
| `/dap/page` | `GET /admin/page` | `handlers.AdminPageList` | List all pages |
| `/dap/page/create` | `GET /admin/page/create` | `handlers.PageCreatePage` | Create page form |
| — | `POST /admin/page` | `handlers.PageCreateSubmit` | Create page |
| `/dap/page/[slug]` | `GET /admin/page/:id` | `handlers.PageEditPage` | Edit page form |
| — | `PUT /admin/page/:id` | `handlers.PageUpdate` | Update page |
| `/dap/password` | `GET /admin/password` | `handlers.ChangePasswordPage` | Change password form |
| — | `POST /admin/password` | `handlers.ChangePasswordSubmit` | Submit password change |

### API Routes (for AJAX calls)

| Nuxt tRPC | Go Route | Description |
|-----------|----------|-------------|
| `blog.article` | `GET /api/blog?page=&perPage=&terms=` | Paginated blog listing |
| `blog.read` | `GET /api/blog/:slug` | Single article data |
| `blog.comments` | `GET /api/blog/comments` | Cached Disqus comments |
| `page.entry` | `GET /api/page/:slug` | Single page data |
| — | `POST /api/admin/upload/image/:type` | Image upload to posts/pages |

---

## 4. Proposed Directory Structure (Go)

```
.
├── cmd/
│   └── server/
│       └── main.go               # Entry point: config, DB init, routes, server start
├── internal/
│   ├── config/
│   │   └── config.go             # Env validation (using envconfig or caarlos0/env)
│   ├── database/
│   │   ├── mysql.go              # MySQL connection pool (database/sql + sqlc)
│   │   └── migrations/           # SQL migration files
│   │       ├── 000001_create_articles.up.sql
│   │       ├── 000001_create_articles.down.sql
│   │       └── ...
│   ├── auth/
│   │   ├── jwt.go                # JWT sign/verify (golang-jwt)
│   │   ├── argon2.go             # Password hash/verify
│   │   └── middleware.go         # Fiber middleware for auth
│   ├── handlers/
│   │   ├── home.go               # Home page handler
│   │   ├── blog.go               # Blog list + single read
│   │   ├── page.go               # Custom page handlers
│   │   ├── admin.go              # Admin dashboard
│   │   ├── admin_blog.go         # Admin blog CRUD
│   │   ├── admin_page.go         # Admin page CRUD
│   │   ├── admin_auth.go         # Login/logout
│   │   ├── upload.go             # Image upload handler
│   │   └── helpers.go            # Shared handler utilities
│   ├── models/
│   │   └── models.go             # Go structs for DB rows (or sqlc generated)
│   ├── repository/
│   │   ├── articles.go           # Article DB queries
│   │   ├── pages.go              # Page DB queries
│   │   └── users.go              # User DB queries
│   ├── render/
│   │   ├── templ.go              # Fiber→Templ render helper
│   │   ├── markdown.go           # Goldmark + Chroma config
│   │   └── toc.go                # TOC generation from HTML headings
│   └── cache/
│       └── disqus.go             # Cached Disqus comments fetcher
├── views/
│   ├── layouts/
│   │   ├── base.templ            # Main layout (head, nav, sidebar, footer)
│   │   └── admin.templ           # Admin layout
│   ├── pages/
│   │   ├── home.templ            # Home page
│   │   ├── blog_list.templ       # Blog listing
│   │   ├── blog_read.templ       # Single blog post
│   │   ├── page_read.templ       # Custom page
│   │   └── admin/
│   │       ├── login.templ       # Login form
│   │       ├── dashboard.templ   # Dashboard landing
│   │       ├── blog_list.templ   # Admin blog list
│   │       ├── blog_editor.templ # Blog create/edit form
│   │       ├── page_list.templ   # Admin page list
│   │       ├── page_editor.templ # Page editor form
│   │       └── password.templ    # Change password form
│   └── components/
│       ├── blog_card.templ       # Blog post card
│       ├── pagination.templ      # Pagination component
│       ├── sidebar.templ         # Sidebar (nav, social, ads)
│       ├── toc.templ             # Table of contents
│       └── comp_title.templ      # Section header component
├── static/
│   ├── css/
│   │   └── styles.css            # Compiled Tailwind output
│   ├── js/
│   │   └── app.js                # Minimal JS (theme toggle, clipboard, etc.)
│   └── images/                   # Static images (logo, home background)
├── storage/                      # Uploaded assets (cover images, content images)
├── sqlc/                         # sqlc generated query code (if using sqlc)
│   ├── queries/
│   │   ├── article.sql
│   │   ├── page.sql
│   │   └── user.sql
│   └── sqlc.yaml                 # sqlc config
├── Dockerfile                    # Multi-stage build
├── docker-compose.yml
├── tailwind.config.js
├── go.mod
└── go.sum
```

---

## 5. Data Flow (Go SSR)

### Blog Post Request Flow

```
Browser → GET /blog/my-post-slug
  │
  ▼
Fiber Router → handlers.BlogRead(c *fiber.Ctx)
  │
  ├── 1. Extract slug from URL params
  ├── 2. Auth check: read auth cookie, verify JWT (sets isAdmin flag)
  │
  ├── 3. Query DB: SELECT * FROM articles WHERE slug = ? AND (published = true OR isAdmin = true)
  │
  ├── 4. Render markdown (server-side):
  │     ├── goldmark.Convert([]byte(article.Content), &htmlBuf)
  │     ├── Chroma highlights code blocks during conversion
  │     └── Generate TOC from heading structure (regex or HTML parser)
  │
  ├── 5. Build view model:
  │     └── BlogPostView {
  │           Title, Slug, Description,
  │           Content: template.HTML(htmlBuf.String()),
  │           CreatedAt: formatted date,
  │           CoverURL, ThumbnailURL,
  │           TOC: []TOCEntry{ID, Text, Level},
  │           IsAdmin: bool,
  │           CanonicalURL, OGImageURL,
  │         }
  │
  ├── 6. Render Templ component:
  │     └── layouts.Base(blog_read.BlogRead(viewModel)).Render(ctx, c.Response().BodyWriter())
  │
  └── 7. Send complete HTML response
        (No client-side rendering needed — markdown is already HTML)
```

### Blog Listing with Search/Pagination

```
Browser → GET /blog?page=2&terms=golang
  │
  ▼
Fiber Router → handlers.BlogList(c *fiber.Ctx)
  │
  ├── 1. Parse query params: page, perPage, terms
  ├── 2. Query DB:
  │     SELECT * FROM articles
  │     WHERE published = true
  │       AND title LIKE '%golang%'
  │     ORDER BY createdAt DESC
  │     LIMIT 10 OFFSET 10
  │
  ├── 3. Count total for pagination metadata
  ├── 4. Build view model with pagination info
  │
  └── 5. Render HTML (fully server-rendered)

  ── Alpine.js enhanced interactions ──
  - Search input: x-on:keyup.debounce.500ms="submit()" on the form
    → triggers full form submit (full page reload with ?terms=...)
  - Pagination: standard <a> links, no JS needed
  - Optional: keep search value in Alpine state for UX (x-model="search")
```

### Markdown Rendering (Server-Side Only)

```
Raw markdown from DB
    │
    ▼
Goldmark parser
    │
    ├── GFM extensions (tables, strikethrough, task lists, autolinks)
    ├── heading IDs (for TOC anchor links)
    ├── <img> tags get data-zoomable attribute (custom renderer)
    │
    ▼
Chroma highlighter (extension)
    │
    └── ```go blocks → <pre><code class="language-go"> with syntax-colored spans
        (No JS needed for highlighting — done at build/render time)
    │
    ▼
HTML string → template.HTML (safe, pre-escaped)
    │
    ▼
Templ component injects into layout → final HTML response
```

---

## 6. Migration Phases

### Phase 1: Foundation (Week 1-2)

- [x] Initialize Go module, import Fiber, Templ
- [x] Set up MySQL connection pool (database/sql + sqlc or GORM)
- [x] Port database schema to Go structs
- [x] Set up golang-migrate with existing SQL migration files
- [x] Set up Tailwind CSS build pipeline (CLI watch mode)
- [x] Set up Templ tooling: `templ generate --watch`
- [x] Create base layout Templ components (`base.templ`, navigation, sidebar)
- [x] Create Fiber→Templ render helper function
- [x] Implement auth system (JWT + Argon2 in Go)
- [x] Create auth middleware for Fiber

### Phase 2: Public Pages (Week 3-4)

- [x] Home page: fetch latest 2 articles, render with Templ
- [x] Blog listing: paginated query + server-rendered pagination
- [x] Blog search: query with `LIKE %term%`, server-rendered results
- [x] Single blog post: Goldmark markdown → HTML, Chroma highlighting
- [x] Custom pages: `/p/project`, `/p/about` with markdown content
- [x] TOC generation: parse HTML headings, inject into sidebar
- [x] Static file server: `/ias/*` → `storage/` directory
- [x] SEO: Open Graph meta tags, canonical URLs, schema.org JSON-LD
- [x] OG image: generate via server-side image (or static template)
- [x] Disqus comments: embed client-side (only client JS remaining)
- [x] Google AdSense embed
- [x] Google Analytics (gtag via script tag)
- [x] Sitemap generation

### Phase 3: Admin Dashboard (Week 5-6)

- [x] Login page + form + JWT cookie issuance
- [x] Admin middleware (check JWT cookie on `/admin/*` routes)
- [x] Dashboard landing page
- [x] Blog CRUD: list, create (with markdown editor), edit, delete
- [x] Page CRUD: list, create, edit
- [x] Image upload endpoint → `storage/posts/` or `storage/pages/`
- [x] Change password form
- [x] Markdown editor: simple textarea with preview (or client-side light editor)

### Phase 4: Polish & Alpine.js Enhancement (Week 7-8)

- [x] Dark/light theme toggle with Alpine.js + localStorage persistence
- [x] Mobile navigation slideover with Alpine.js x-show/x-transition
- [x] TOC expand/collapse with Alpine.js
- [x] Medium-zoom for images (tiny vanilla JS library)
- [x] Copy-to-clipboard for URLs with Alpine.js feedback state
- [x] Blog search with Alpine.js debounced form submission
- [x] Breadcrumb navigation (if applicable)
- [x] Facebook share link
- [x] Docker multi-stage build
- [x] Performance testing vs Nuxt version

---

## 7. Key Go Dependencies

```go
// go.mod (generated)
module github.com/ambrizals/personal-v5-go

go 1.22

require (
  github.com/gofiber/fiber/v2          // HTTP framework
  github.com/a-h/templ                  // Template engine
  github.com/yuin/goldmark              // Markdown parser
  github.com/alecthomas/chroma/v2       // Syntax highlighting
  github.com/golang-jwt/jwt/v5          // JWT
  github.com/alexedwards/argon2id       // Argon2 password hashing
  github.com/go-sql-driver/mysql        // MySQL driver
  github.com/golang-migrate/migrate/v4  // DB migrations
  github.com/disintegration/imaging     // Image processing
  github.com/google/uuid                // UUID generation
  github.com/joho/godotenv              // .env loading
)
```

If using **sqlc** instead of GORM, add:
```
  github.com/sqlc-dev/sqlc              // Codegen (dev tool only)
```

---

## 8. Auth Flow (Go Equivalent)

```
Login:
  POST /admin/login
    ├── Parse form: username, password
    ├── SELECT * FROM users WHERE username = ?
    ├── argon2id.ComparePassword(user.Password, input.Password)
    ├── If match: jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
    │     "sub": user.ID,
    │     "exp": time.Now().Add(7 * 24 * time.Hour).Unix(),
    │   })
    │   → Sign with APP_KEY
    │   → Set cookie: "auth" = tokenString (httpOnly, secure, sameSite=lax, path=/)
    │   → Redirect to /admin
    └── If no match: re-render login form with error

Middleware:
  func AuthMiddleware() fiber.Handler {
    return func(c *fiber.Ctx) error {
      token := c.Cookies("auth")
      if token == "" {
        return c.Redirect("/admin/login")
      }
      claims, err := jwt.Parse(token, keyFunc)
      if err != nil {
        return c.Redirect("/admin/login")
      }
      c.Locals("userID", claims.Subject)
      return c.Next()
    }
  }
```

---

## 9. Changes from Nuxt to Go — Detailed Comparison

| Aspect | Nuxt 3 (Current) | Go + Fiber (Target) |
|--------|-----------------|---------------------|
| **Rendering location** | Markdown rendered client-side via md-editor-v3 | Markdown rendered server-side via Goldmark |
| **Page transitions** | Vue Router SPA (client-side) | Full page loads |
| **Syntax highlighting** | highlight.js (client-side, loads ~1MB) | Chroma (server-side, zero client bytes) |
| **TOC generation** | tocbot (client-side, parses DOM) | Server-side: parse HTML headings, inject into TOC |
| **Image zoom** | medium-zoom (client-side JS, ~5KB) | medium-zoom (same, tiny vanilla JS) |
| **Theme toggle** | Vue reactive state | Alpine.js `x-data` + `localStorage` |
| **Mobile menu** | USlideover (Vue component) | Alpine.js `x-show` + `x-transition` |
| **Search** | Debounced Vue refetch + tRPC | Server-side: `GET /blog?terms=...` form submit |
| **Pagination** | Vue client state + tRPC | Server-side: `<a>` links to `?page=N` |
| **API client** | @trpc/client (type-safe) | Direct Fiber HTTP handlers |
| **Build output** | Nuxt SSR bundle + Vue SPA JS (~200KB+) | Single Go binary (~15MB), zero JS framework |
| **Startup time** | 3-10s (Node.js + Vue compilation) | <100ms (compiled Go binary) |
| **Memory per request** | ~50-100MB (Node.js) | ~5-10MB (Go) |
| **Template errors** | Runtime (Vue dev warning) | Compile-time (Templ generates Go code) |

---

## 10. Markdown Editor in Admin

Since the current markdown editor (`md-editor-v3`) is a Vue component that runs client-side, here are the options:

### Option A: Simple textarea + server-side preview
- Use a `<textarea>` for markdown input
- Server-side preview: clicking "Preview" sends content to server via AJAX, returns Goldmark-rendered HTML
- **Pro:** No JS framework needed; **Con:** Less polished editing experience

### Option B: EasyMDE (vanilla JS, no framework)
- [EasyMDE](https://github.com/Ionaru/easy-markdown-editor) — lightweight markdown editor (vanilla JS, ~30KB)
- Includes toolbar, preview toggle, auto-saving
- Communicates with Go backend via standard form POST or fetch API
- **Pro:** Decent editing experience, no Vue/React dependency

### Option C: CodeMirror 6 (vanilla JS)
- [CodeMirror 6](https://codemirror.net/) — professional code editor with markdown support
- Larger but fully featured, no framework lock-in
- **Pro:** Best editing experience; **Con:** Larger bundle (~100KB+ gzipped)

**Recommendation:** Option B (EasyMDE) — it is lightweight, vanilla JS, and provides a good editing experience comparable to the current md-editor-v3.

---

## 11. Alpine.js Integration Patterns (instead of HTMX)

Alpine.js is used for **local UI state** only — it does not communicate with the server directly. All data fetching is done via standard full page loads or form submissions.

### Pattern 1: Theme Toggle

```html
<!-- In base layout, Alpine handles dark/light mode -->
<html x-data="{ 
  darkMode: localStorage.getItem('theme') === 'dark' || 
            (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches) 
}"
      x-init="darkMode && document.documentElement.classList.add('dark')"
      x-bind:class="{ 'dark': darkMode }">

  <button @click="
    darkMode = !darkMode; 
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark');
  ">
    <!-- icon: x-show="darkMode" for sun, x-show="!darkMode" for moon -->
  </button>
</html>
```

### Pattern 2: Mobile Menu

```html
<nav x-data="{ mobileOpen: false }">
  <!-- Hamburger button -->
  <button @click="mobileOpen = !mobileOpen" class="md:hidden">
    <svg x-show="!mobileOpen">...</svg>  <!-- hamburger icon -->
    <svg x-show="mobileOpen">...</svg>   <!-- X icon -->
  </button>

  <!-- Slideover panel -->
  <div x-show="mobileOpen"
       x-transition:enter="transition ease-out duration-200"
       x-transition:enter-start="opacity-0 -translate-y-2"
       x-transition:enter-end="opacity-100 translate-y-0"
       x-transition:leave="transition ease-in duration-150"
       x-transition:leave-start="opacity-100 translate-y-0"
       x-transition:leave-end="opacity-0 -translate-y-2"
       class="md:hidden">
    <!-- mobile nav links -->
  </div>
</nav>
```

### Pattern 3: TOC Expand/Collapse

```html
<div x-data="{ expanded: true }">
  <button @click="expanded = !expanded">
    <span>Table of Contents</span>
    <svg x-bind:class="{ 'rotate-180': expanded }">...</svg>
  </button>
  <nav x-show="expanded" x-transition>
    <!-- TOC links -->
  </nav>
</div>
```

### Pattern 4: Copy-to-Clipboard

```html
<div x-data="{ copied: false }">
  <button @click="
    navigator.clipboard.writeText(window.location.href);
    copied = true;
    setTimeout(() => copied = false, 2000);
  ">
    <span x-show="!copied">Copy Link</span>
    <span x-show="copied" class="text-green-600">Copied!</span>
  </button>
</div>
```

### Pattern 5: Debounced Search Form Submission

```html
<form action="/blog" method="GET" x-ref="searchForm">
  <input type="text" name="terms"
         x-model="search"
         x-on:keyup.debounce.500ms="$refs.searchForm.submit()"
         placeholder="Search articles..." />
</form>
```

### Comparison: Alpine.js vs HTMX for This Project

| Feature | Alpine.js | HTMX |
|---------|-----------|------|
| **Theme toggle** | ✅ Perfect fit (local state only) | ❌ Overkill (no server needed) |
| **Mobile menu** | ✅ Perfect fit (local state only) | ❌ Overkill |
| **TOC toggle** | ✅ Perfect fit (local state only) | ❌ Overkill |
| **Copy-to-clipboard** | ✅ Perfect fit (browser API only) | ❌ Not applicable |
| **Search (live results)** | ❌ Not designed for server calls | ✅ Would swap results without reload |
| **Pagination (live swap)** | ❌ Not designed for server calls | ✅ Would swap content without reload |
| **Form submission (live)** | ❌ Triggers full page submit | ✅ Would submit without reload |
| **Bundle size** | ~14 KB minified | ~14 KB minified |
| **Learning curve** | Minimal (HTML attributes) | Minimal (HTML attributes) |

Since you explicitly do not want HTMX, all server interactions use standard full-page form submissions/URL navigation. Alpine.js handles only local UI chrome — theme, menu, TOC, clipboard. This is exactly what Alpine.js was designed for.

---

## 12. Markdown Rendering Setup (Goldmark + Chroma)

```go
// internal/render/markdown.go

import (
    "bytes"
    "strings"

    "github.com/yuin/goldmark"
    "github.com/yuin/goldmark/extension"
    "github.com/yuin/goldmark/parser"
    "github.com/yuin/goldmark/renderer/html"
    highlighting "github.com/yuin/goldmark-highlighting/v2"
    "github.com/alecthomas/chroma/styles"
    "github.com/a-h/templ"
)

var md goldmark.Markdown

func init() {
    md = goldmark.New(
        goldmark.WithExtensions(
            extension.GFM,                    // Tables, strikethrough, task lists, autolinks
            extension.Footnote,               // Footnotes
            extension.Typographer,            // Smart quotes, dashes
            highlighting.NewHighlighting(     // Syntax highlighting
                highlighting.WithStyle("github"),
            ),
        ),
        goldmark.WithParserOptions(
            parser.WithAutoHeadingID(),       // Auto-generate heading IDs for TOC
        ),
        goldmark.WithRendererOptions(
            html.WithUnsafe(),                // Allow raw HTML in markdown
        ),
    )
}

// Render converts markdown to HTML string
func Render(source string) (string, error) {
    var buf bytes.Buffer
    if err := md.Convert([]byte(source), &buf); err != nil {
        return "", err
    }
    // Add data-zoomable to all images for medium-zoom
    html := buf.String()
    html = strings.ReplaceAll(html, "<img ", `<img data-zoomable="" `)
    return html, nil
}

// Unsafe wraps rendered HTML as a Templ component (bypasses escaping)
func Unsafe(html string) templ.Component {
    return templ.ComponentFunc(func(ctx context.Context, w io.Writer) error {
        _, err := io.WriteString(w, html)
        return err
    })
}
```

---

## 13. TOC Generation (Server-Side)

```go
// internal/render/toc.go

import (
    "regexp"
    "strconv"
    "strings"
)

type TOCEntry struct {
    ID    string
    Text  string
    Level int  // 2 = h2, 3 = h3
}

var headingRegex = regexp.MustCompile(`<h([2-3]) id="([^"]+)"[^>]*>(.*?)</h[2-3]>`)

// GenerateTOC parses rendered HTML headings into a table of contents
func GenerateTOC(html string) []TOCEntry {
    matches := headingRegex.FindAllStringSubmatch(html, -1)
    toc := make([]TOCEntry, 0, len(matches))
    for _, m := range matches {
        level, _ := strconv.Atoi(m[1])
        toc = append(toc, TOCEntry{
            ID:    m[2],
            Text:  stripTags(m[3]),
            Level: level,
        })
    }
    return toc
}

func stripTags(s string) string {
    tagRegex := regexp.MustCompile(`<[^>]*>`)
    return strings.TrimSpace(tagRegex.ReplaceAllString(s, ""))
}
```

---

## 14. Docker Build

```dockerfile
# Dockerfile (multi-stage build)
FROM golang:1.22-alpine AS builder

RUN apk add --no-cache gcc musl-dev

WORKDIR /app

# Cache dependencies
COPY go.mod go.sum ./
RUN go mod download

# Generate Templ code
COPY views/ ./views/
RUN go run github.com/a-h/templ/cmd/templ generate

# Build binary
COPY . .
RUN CGO_ENABLED=0 go build -o server ./cmd/server

# --- Runtime stage ---
FROM alpine:3.19

RUN apk add --no-cache ca-certificates tzdata

WORKDIR /app
COPY --from=builder /app/server .
COPY --from=builder /app/static ./static
COPY --from=builder /app/storage ./storage

EXPOSE 3000
CMD ["./server"]
```

---

## 15. Migration Risks & Mitigations

| Risk | Mitigation |
|------|-----------|
| **Markdown rendering differences** | Run Goldmark + md-editor-v3 side-by-side during transition; compare outputs for a set of test articles |
| **SEO regression** | Keep existing Nuxt site live while building Go version; compare Lighthouse scores on both |
| **Disqus comment thread IDs change** | Ensure article slugs/IDs stay identical; Disqus threads are keyed by URL |
| **Image URLs break** | Keep `/ias/*` path structure identical; migrate storage/ directory as-is |
| **Admin editor experience degrades** | Test EasyMDE/CodeMirror alternatives against existing workflow before committing |
| **Session/auth cookie format** | Keep JWT cookie name as `auth` and same signing method to avoid forcing re-login during migration |
| **Feature parity gap** | Toggle feature parity with a checklist; use the current site as the reference |

---

## 16. Summary

The migration from Nuxt 3 to Go + Fiber achieves the goal of **eliminating client-side rendering for navigation** and **moving markdown rendering to the server**. The target stack is:

| Component | Choice | Why |
|-----------|--------|-----|
| HTTP Router | **Fiber** | Fast, Express-like API, large ecosystem |
| Template Engine | **Templ** | Type-safe, compiles to Go, component-based, Tailwind compatible |
| Markdown | **Goldmark + Chroma** | Server-side rendering, syntax highlighting at build time |
| Database | **sqlc** (or GORM) | Type-safe SQL, or full ORM if preferred |
| DOM Interactivity | **Alpine.js** | Lightweight (14KB) for theme toggle, mobile menu, TOC, clipboard — no server calls |
| Build | **Single Go binary** | ~15MB, no Node.js needed in production, instant startup |

**Key wins over Nuxt 3:**
- No Vue.js bundle sent to browser (~200KB+ saved per page load)
- No client-side rehydration (page is ready immediately)
- Syntax highlighting done server-side (no highlight.js download)
- Alpine.js handles local UI chrome (14KB vs 200KB+ for Vue)
- Single binary deployment (no Node.js runtime)
- Faster startup, lower memory, simpler infrastructure
- Markdown rendering is deterministic and SEO-friendly

---

---

# Appendix: Template Engine Comparison for Go + Fiber + Alpine.js

This appendix provides concrete code examples for how each template engine candidate works with Fiber — covering components, page layouts, Alpine.js integration, and server-side markdown rendering.

## Overview of Candidates

| Engine | Type Safety | Components | Go Logic in Templates | Alpine.js Compat | Fiber Support |
|--------|-------------|------------|-----------------------|-----------------|---------------|
| **Templ** | ✅ Compile-time | ✅ Yes (composable functions) | ✅ Native Go syntax | ✅ Seamless | ✅ Render helper function |
| **html/template** | ❌ Runtime | ⚠️ Partial (define/template) | ⚠️ Limited functions | ✅ Seamless | ✅ Native via `fiber.Views` |
| **Jet** | ❌ Runtime | ⚠️ Partial (blocks/imports) | ⚠️ Limited | ✅ Seamless | ✅ Via `gofiber/template/jet` |

---

## A. Templ (Recommended)

Templ compiles `.templ` files into pure Go code. Templates are type-checked at compile time. Components are just Go functions that return `templ.Component`.

### Setup

```go
// go.mod
module github.com/ambrizals/personal-v5-go

go 1.22

require (
  github.com/gofiber/fiber/v2
  github.com/a-h/templ
  github.com/yuin/goldmark
  github.com/alecthomas/chroma/v2
)
```

### Fiber Render Helper

```go
// internal/render/templ.go
package render

import (
  "github.com/a-h/templ"
  "github.com/gofiber/fiber/v2"
)

// Templ renders a templ.Component into the Fiber response.
// This is the bridge between Fiber and Templ.
func Templ(c *fiber.Ctx, component templ.Component, status ...int) error {
  c.Type("text/html")
  if len(status) > 0 {
    c.Status(status[0])
  }
  return component.Render(c.UserContext(), c.Response().BodyWriter())
}
```

### Components (Templ)

```templ
// views/components/blog_card.templ
package components

import "personal-v5-go/internal/models"

templ BlogCard(article models.ArticleSummary) {
  <div class="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden transition hover:shadow-lg">
    if article.Thumbnail != "" {
      <img src={ templ.URL(article.Thumbnail) } alt={ article.Title }
           class="w-full h-48 object-cover" />
    }
    <div class="p-4">
      <p class="text-sm text-gray-500 dark:text-gray-400">{ article.CreatedAt }</p>
      <h3 class="text-lg font-semibold mt-1">
        <a href={ templ.URL("/blog/" + article.Slug) }
           class="text-gray-900 dark:text-white hover:text-green-600 dark:hover:text-green-400">
          { article.Title }
        </a>
      </h3>
      <p class="text-gray-600 dark:text-gray-300 mt-2 text-sm line-clamp-3">
        { article.Description }
      </p>
    </div>
  </div>
}
```

```templ
// views/components/pagination.templ
package components

type PaginationData struct {
  Current   int
  LastPage  int
  TotalItem int
  PerPage   int
  BaseURL   string
}

templ Pagination(p PaginationData) {
  if p.LastPage > 1 {
    <div class="flex justify-center items-center space-x-2 mt-8">
      if p.Current > 1 {
        <a href={ templ.URL(sprint("%s?page=%d", p.BaseURL, p.Current - 1)) }
           class="px-4 py-2 rounded bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition">
          Previous
        </a>
      }
      <span class="px-4 py-2 text-sm">
        Page { p.Current } of { p.LastPage }
      </span>
      if p.Current < p.LastPage {
        <a href={ templ.URL(sprint("%s?page=%d", p.BaseURL, p.Current + 1)) }
           class="px-4 py-2 rounded bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition">
          Next
        </a>
      }
    </div>
  }
}
```

```templ
// views/components/comp_title.templ
package components

templ CompTitle(title string, link string) {
  <div class="flex items-center justify-between mb-6">
    <h2 class="text-2xl font-bold text-gray-900 dark:text-white">{ title }</h2>
    if link != "" {
      <a href={ templ.URL(link) }
         class="text-green-600 dark:text-green-400 hover:underline text-sm flex items-center gap-1">
        Show All
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
        </svg>
      </a>
    }
  </div>
}
```

### Layout (Base Template with Alpine.js)

```templ
// views/layouts/base.templ
package layouts

import (
  "personal-v5-go/internal/models"
  "personal-v5-go/views/components"
)

templ Base(title string, description string, canonical string, data models.PageData, children templ.Component) {
  <!DOCTYPE html>
  <html lang="en"
        x-data="{ darkMode: localStorage.getItem('theme') === 'dark' || (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches) }"
        x-init="if (darkMode) document.documentElement.classList.add('dark')"
        x-bind:class="{ 'dark': darkMode }">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>{ title }</title>
      <meta name="description" content={ description } />
      <link rel="canonical" href={ templ.URL(canonical) } />

      <!-- Open Graph -->
      <meta property="og:title" content={ title } />
      <meta property="og:description" content={ description } />
      <meta property="og:url" content={ templ.URL(canonical) } />
      <meta property="og:type" content="website" />

      <!-- Tailwind CSS -->
      <link href="/static/css/styles.css" rel="stylesheet" />

      <!-- Alpine.js (lightweight, no build step) -->
      <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
    </head>
    <body class="bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 min-h-screen">
      @Navbar(data)
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div class="flex flex-col lg:flex-row gap-8">
          <main class="flex-1 min-w-0">
            @children
          </main>
          @Sidebar(data)
        </div>
      </div>
      @Footer()
      <!-- Google Analytics -->
      <script async src="https://www.googletagmanager.com/gtag/js?id=G-DTD922V4TP"></script>
      <script>
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', 'G-DTD922V4TP');
      </script>
    </body>
  </html>
}

templ Navbar(data models.PageData) {
  <nav class="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-50"
       x-data="{ mobileOpen: false }">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between h-16 items-center">
        <a href="/" class="flex items-center">
          <img src="/static/images/logo-light.png" alt="Logo" class="h-8 block dark:hidden" />
          <img src="/static/images/logo-night.png" alt="Logo" class="h-8 hidden dark:block" />
        </a>
        <!-- Desktop nav -->
        <div class="hidden md:flex items-center space-x-6">
          for _, menu := range data.WebMenus {
            <a href={ templ.URL(menu.To) }
               class="text-gray-700 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-400 transition">
              { menu.Name }
            </a>
          }
          <!-- Theme toggle -->
          <button @click="darkMode = !darkMode; localStorage.setItem('theme', darkMode ? 'dark' : 'light')"
                  class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">
            <svg x-show="!darkMode" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/>
            </svg>
            <svg x-show="darkMode" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/>
            </svg>
          </button>
        </div>
        <!-- Mobile hamburger -->
        <button @click="mobileOpen = !mobileOpen" class="md:hidden p-2">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path x-show="!mobileOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
            <path x-show="mobileOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
      </div>
    </div>
    <!-- Mobile menu -->
    <div x-show="mobileOpen"
         x-transition:enter="transition ease-out duration-200"
         x-transition:enter-start="opacity-0 -translate-y-2"
         x-transition:enter-end="opacity-100 translate-y-0"
         x-transition:leave="transition ease-in duration-150"
         x-transition:leave-start="opacity-100 translate-y-0"
         x-transition:leave-end="opacity-0 -translate-y-2"
         class="md:hidden border-t dark:border-gray-700">
      <div class="px-4 py-3 space-y-2">
        for _, menu := range data.WebMenus {
          <a href={ templ.URL(menu.To) }
             class="block px-3 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
            { menu.Name }
          </a>
        }
      </div>
    </div>
  </nav>
}
```

### Pages (Templ)

```templ
// views/pages/blog_read.templ
package pages

import (
  "personal-v5-go/internal/models"
  "personal-v5-go/internal/render"
  "personal-v5-go/views/layouts"
)

templ BlogRead(article models.Article, toc []models.TOCEntry, isAdmin bool) {
  @layouts.Base(article.Title, article.Description, "/blog/"+article.Slug, data,
    children(article, toc, isAdmin))
}

templ children(article models.Article, toc []models.TOCEntry, isAdmin bool) {
  <article class="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
    if article.Cover != "" {
      <img src={ templ.URL(article.Cover) } alt={ article.Title }
           class="w-full h-64 sm:h-96 object-cover" data-zoomable="" />
    }
    <div class="p-6 sm:p-8">
      <h1 class="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
        { article.Title }
      </h1>
      <div class="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-6">
        <span>{ article.CreatedAt }</span>
        if isAdmin {
          <a href={ templ.URL("/admin/blog/" + strconv.Itoa(article.ID)) }
             class="text-green-600 dark:text-green-400 hover:underline">Edit</a>
        }
      </div>

      <!-- TOC with Alpine.js expand/collapse -->
      if len(toc) > 0 {
        <div class="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
             x-data="{ expanded: true }">
          <button @click="expanded = !expanded"
                  class="flex items-center justify-between w-full text-sm font-semibold text-gray-700 dark:text-gray-300">
            <span>Table of Contents</span>
            <svg class="w-4 h-4 transition-transform"
                 x-bind:class="{ 'rotate-180': expanded }"
                 fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
            </svg>
          </button>
          <nav x-show="expanded" x-transition class="mt-3 space-y-1">
            for _, entry := range toc {
              <a href={ templ.URL("#" + entry.ID) }
                 class={ "block text-sm hover:text-green-600 dark:hover:text-green-400 transition " +
                        templ.KV("pl-4", entry.Level == 3) +
                        templ.KV("text-gray-600 dark:text-gray-400", entry.Level == 3) +
                        templ.KV("font-medium text-gray-800 dark:text-gray-200", entry.Level == 2) }>
                { entry.Text }
              </a>
            }
          </nav>
        </div>
      }

      <!-- Markdown content (pre-rendered server-side) -->
      <div class="prose dark:prose-invert max-w-none
                  prose-headings:scroll-mt-20
                  prose-img:rounded-lg prose-img:cursor-pointer
                  prose-pre:bg-gray-900 prose-pre:text-gray-100">
        @render.Unsafe(article.ContentHTML)
      </div>

      <!-- Social share with Alpine.js -->
      <div class="mt-8 pt-6 border-t dark:border-gray-700 flex items-center gap-4"
           x-data="{ copied: false }">
        <span class="text-sm text-gray-500 dark:text-gray-400">Share:</span>
        <a href={ templ.URL("https://www.facebook.com/sharer/sharer.php?u=" + canonicalURL) }
           target="_blank" rel="noopener noreferrer"
           class="text-blue-600 hover:text-blue-700 transition">Facebook</a>
        <button @click="
          navigator.clipboard.writeText(window.location.href);
          copied = true;
          setTimeout(() => copied = false, 2000);
        " class="text-sm text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 transition">
          <span x-show="!copied">Copy Link</span>
          <span x-show="copied" class="text-green-600">Copied!</span>
        </button>
      </div>
    </div>
  </article>

  <!-- Disqus comments -->
  <div class="mt-8 bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
    <h3 class="text-lg font-semibold mb-4">Comments</h3>
    <div id="disqus_thread"></div>
    <script>
      (function() {
        var d = document, s = d.createElement('script');
        s.src = 'https://ambrizalofficialsblog.disqus.com/embed.js';
        s.setAttribute('data-timestamp', +new Date());
        (d.head || d.body).appendChild(s);
      })();
    </script>
  </div>

  <!-- Medium zoom -->
  <script src="https://cdn.jsdelivr.net/npm/medium-zoom@1.1.0/dist/medium-zoom.min.js"></script>
  <script>
    document.addEventListener('DOMContentLoaded', () => {
      mediumZoom('[data-zoomable]');
    });
  </script>
}
```

```templ
// views/pages/blog_list.templ
package pages

import (
  "personal-v5-go/internal/models"
  "personal-v5-go/views/components"
  "personal-v5-go/views/layouts"
)

templ BlogList(articles []models.ArticleSummary, pagination components.PaginationData, searchTerms string) {
  @layouts.Base("Blog - Ambrizal", "Blog posts about programming and technology", "/blog", data,
    children(articles, pagination, searchTerms))
}

templ children(articles []models.ArticleSummary, pagination components.PaginationData, searchTerms string) {
  <div x-data="{ search: '{ searchTerms }' }">
    @components.CompTitle("Blog", "")

    <!-- Search input with Alpine.js debounced submit -->
    <form action="/blog" method="GET" class="mb-6" x-ref="searchForm">
      <div class="relative">
        <input type="text" name="terms"
               x-model="search"
               x-on:keyup.debounce.500ms="$refs.searchForm.submit()"
               placeholder="Search articles..."
               class="w-full px-4 py-2 pl-10 rounded-lg border border-gray-300 dark:border-gray-600
                      bg-white dark:bg-gray-800 focus:ring-2 focus:ring-green-500 focus:border-transparent
                      outline-none transition" />
        <svg class="absolute left-3 top-2.5 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
        </svg>
      </div>
    </form>

    if len(articles) == 0 {
      <div class="text-center py-12 text-gray-500 dark:text-gray-400">
        <p class="text-lg">No articles found.</p>
      </div>
    } else {
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        for _, article := range articles {
          @components.BlogCard(article)
        }
      </div>
    }

    @components.Pagination(pagination)
  </div>
}
```

### Handler (Go + Fiber)

```go
// internal/handlers/blog.go
package handlers

import (
  "strconv"
  "github.com/gofiber/fiber/v2"
  "personal-v5-go/internal/render"
  "personal-v5-go/internal/repository"
  "personal-v5-go/internal/markdown"
  "personal-v5-go/views/pages"
)

type BlogHandler struct {
  repo *repository.ArticleRepo
}

func NewBlogHandler(repo *repository.ArticleRepo) *BlogHandler {
  return &BlogHandler{repo: repo}
}

func (h *BlogHandler) BlogList(c *fiber.Ctx) error {
  page, _ := strconv.Atoi(c.Query("page", "1"))
  perPage := 10
  terms := c.Query("terms", "")

  articles, pagination := h.repo.FindPublished(page, perPage, terms)

  return render.Templ(c, pages.BlogList(articles, pagination, terms))
}

func (h *BlogHandler) BlogRead(c *fiber.Ctx) error {
  slug := c.Params("slug")

  article, err := h.repo.FindBySlug(slug, isAdmin(c))
  if err != nil {
    return c.Status(404).SendString("Not found")
  }

  // Server-side markdown rendering
  contentHTML, _ := markdown.Render(article.Content)
  toc := markdown.GenerateTOC(contentHTML)
  article.ContentHTML = contentHTML

  return render.Templ(c, pages.BlogRead(article, toc, isAdmin(c)))
}

func isAdmin(c *fiber.Ctx) bool {
  return c.Locals("userID") != nil
}
```

---

## B. html/template (Go Standard Library)

The built-in Go template engine. No type safety — errors surface at runtime. Components use `{{define}}`/`{{template}}`.

### Setup with Fiber

```go
// cmd/server/main.go
package main

import (
  "github.com/gofiber/fiber/v2"
  "github.com/gofiber/template/html/v2"
)

func main() {
  engine := html.New("./views", ".html")
  engine.AddFunc("renderMarkdown", func(content string) (template.HTML, error) {
    html, err := markdown.Render(content)
    return template.HTML(html), err
  })
  engine.AddFunc("generateTOC", func(content string) []TOCEntry {
    return markdown.GenerateTOC(content)
  })
  engine.Reload(true) // hot reload in dev

  app := fiber.New(fiber.Config{Views: engine})
}
```

### Components (html/template)

```html
<!-- views/components/blog_card.html -->
{{ define "blog_card" }}
<div class="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden transition hover:shadow-lg">
  {{ if .Thumbnail }}
  <img src="{{ .Thumbnail }}" alt="{{ .Title }}" class="w-full h-48 object-cover" />
  {{ end }}
  <div class="p-4">
    <p class="text-sm text-gray-500 dark:text-gray-400">{{ .CreatedAt }}</p>
    <h3 class="text-lg font-semibold mt-1">
      <a href="/blog/{{ .Slug }}" class="text-gray-900 dark:text-white hover:text-green-600">
        {{ .Title }}
      </a>
    </h3>
    <p class="text-gray-600 dark:text-gray-300 mt-2 text-sm">{{ .Description }}</p>
  </div>
</div>
{{ end }}
```

### Layout (html/template)

```html
<!-- views/layouts/base.html -->
<!DOCTYPE html>
<html lang="en"
      x-data="{ darkMode: localStorage.getItem('theme') === 'dark' || (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches) }"
      x-init="darkMode && document.documentElement.classList.add('dark')"
      x-bind:class="{ 'dark': darkMode }">
<head>
  <title>{{ .Title }} - Ambrizal</title>
  <link href="/static/css/styles.css" rel="stylesheet" />
  <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
</head>
<body>
  {{ template "navbar" . }}
  <main>{{ embed }}</main>
  {{ template "footer" . }}
</body>
</html>
```

### Handler (html/template)

```go
func (h *BlogHandler) BlogRead(c *fiber.Ctx) error {
  slug := c.Params("slug")
  article, err := h.repo.FindBySlug(slug, isAdmin(c))
  if err != nil {
    return c.Status(404).Render("errors/404", fiber.Map{})
  }

  contentHTML, _ := markdown.Render(article.Content)
  toc := markdown.GenerateTOC(contentHTML)

  return c.Render("pages/blog_read", fiber.Map{
    "Title":       article.Title,
    "Description": article.Description,
    "ContentHTML": template.HTML(contentHTML),
    "TOC":         toc,
  }, "layouts/base")
}
```

---

## C. Comparison Summary

| Aspect | Templ | html/template | Jet |
|--------|-------|---------------|-----|
| **Component syntax** | Go functions: `templ BlogCard(article Article)` | Define blocks: `{{define "blog_card"}}` | Blocks/imports |
| **Type safety** | ✅ Compile-time | ❌ Runtime (nil panic) | ❌ Runtime |
| **Go logic in templates** | Full Go: `for`, `if`, `switch`, variables | Limited: `range`, `if`, `with`, pipelines | Limited: `range`, `if` |
| **Error discovery** | `templ generate` fails on type mismatch | Only visible when page is hit at runtime | Only visible at runtime |
| **Composability** | ✅ Nested component calls: `@BlogCard(article)` | ⚠️ `{{template "x" .}}` requires manual dot passing | ⚠️ Similar to html/template |
| **IDE support** | LSP, autocomplete, syntax highlighting | Basic syntax highlighting | Basic |
| **Learning curve** | Need to learn `.templ` syntax + `templ generate` workflow | Already know it (Go stdlib) | Need to learn Jet syntax |
| **Markdown rendering** | `render.Unsafe(html)` wraps Goldmark output | `template.HTML(html)` then `{{.ContentHTML}}` | `safeHTML(html)` filter |
| **Alpine.js integration** | Seamless — no difference | Seamless — no difference | Seamless — no difference |
| **Build step** | `templ generate` before `go build` | None | None |
| **Performance** | Fastest (pre-compiled Go) | Fast (cached after parse) | Fast |
| **Bundle size** | Zero runtime overhead | Zero | Zero |

### Key Differences in Practice

**1. Typed vs untyped template data**

```go
// Templ — compiler catches this:
type ArticleView struct { Title string }
article := ArticleView{Title: "Hello"}
pages.BlogRead(article, toc, admin)  // ✅ compiler checks field types

// html/template — no protection:
c.Render("page", fiber.Map{
  "Title":  123,       // ❌ no error until template renders
  "Typos":  "silent",  // ❌ no error, just unused
}, "layout")
```

**2. Component arguments**

```go
// Templ: typed, explicit arguments
templ BlogCard(article ArticleSummary, showExcerpt bool) { ... }
// Usage: @BlogCard(article, true)  // ✅ compiler checks types

// html/template: data via dot scope
// {{template "blog_card" .}} — passes whole context
// Workaround needed for multiple args: {{template "x" dict "a" . "b" true}}
```

**3. Import mechanism**

```go
// Templ: standard Go imports
import "project/views/components"
@components.BlogCard(post)

// html/template: must parse all files together, global namespace only
// {{template "blog_card" .}} — name collision risk across packages
```

**4. Markdown rendering flow**

```
Nuxt (current):     DB → Vue SPA → md-editor-v3 (client) → HTML
Templ (target):     DB → Goldmark (server) → template.HTML → Templ renders → HTML
html/template:      DB → Goldmark (server) → template.HTML → c.Render() → HTML
```

Both achieve the same goal of server-side markdown rendering. The difference is in developer experience and safety guarantees.

---

## D. Recommendation: Stick with Templ

Given the requirements — components, server-side rendering, Alpine.js for lightweight interactivity — **Templ** is the best choice because:

1. **Component architecture matches Vue SFCs** — Each `.templ` file is like a `.vue` file: self-contained, typed, composable. This maps naturally from the current Nuxt structure.

2. **Compile-time safety prevents runtime crashes** — The #1 source of bugs in html/template apps is a `nil` pointer or type mismatch that only surfaces when a specific page is hit. Templ catches these at `templ generate` time.

3. **Native Go syntax in templates** — Write `for`, `if`, `switch` with Go variables directly. No pipe syntax, no custom function workarounds.

4. **Explicit component imports** — Components are Go packages. You `import` them and call them with typed arguments. No global template namespace collisions.

5. **Alpine.js integrates identically** — Alpine's `x-data`, `x-init`, `@click`, `x-show` etc. are all just HTML attributes. Neither engine interferes with them.

6. **Build step is minimal** — `templ generate` (takes <1 second) then `go build`. The output is committed Go code.

### Minimum Viable Project Structure with Templ

```
├── cmd/server/main.go              # Fiber setup, routes
├── internal/
│   ├── handlers/
│   │   ├── blog.go                 # HTTP handlers
│   │   └── admin.go
│   ├── models/
│   │   └── models.go               # Shared types
│   ├── repository/
│   │   └── articles.go             # DB queries
│   └── render/
│       ├── templ.go                # Fiber→Templ bridge
│       ├── markdown.go             # Goldmark + Chroma
│       └── unsafe.go               # template.HTML wrapper for Templ
├── views/
│   ├── layouts/
│   │   └── base.templ              # HTML shell + Alpine.js CDN
│   ├── pages/
│   │   ├── blog_read.templ         # Blog post page
│   │   └── blog_list.templ         # Blog listing page
│   └── components/
│       ├── blog_card.templ         # Reusable card
│       ├── pagination.templ        # Pagination
│       ├── sidebar.templ           # Sidebar with social links
│       └── comp_title.templ        # Section header
├── static/
│   └── css/styles.css              # Tailwind compiled output
├── storage/                        # Uploaded images
├── go.mod
├── go.sum
├── tailwind.config.js
└── Dockerfile
```

### Build & Dev Workflow

```bash
# Terminal 1: Tailwind CSS watch mode
npx tailwindcss -i ./static/css/input.css -o ./static/css/styles.css --watch

# Terminal 2: Templ generate + Go run
templ generate --watch         # auto-regenerate .templ files
# and in another pane:
go run ./cmd/server            # or: air (live reload)

# Production build
templ generate && go build -o server ./cmd/server
```
