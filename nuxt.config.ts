import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";

// https://nuxt.com/docs/api/configuration/nuxt-config

/** Slugs (filename without `.md`) + lastmod of files whose frontmatter is `published !== false`. */
function publishedContent(dir: string): { slug: string; updatedAt?: string }[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .flatMap((entry) => {
      const { data } = matter(readFileSync(join(dir, entry.name), "utf-8"));
      if (data.published === false) return [];
      return [{ slug: entry.name.replace(/\.md$/, ""), updatedAt: data.updatedAt }];
    });
}

export default defineNuxtConfig({
  ssr: true,

  modules: [
    "@nuxt/content",
    "@nuxt/ui",
    "@nuxt/image",
    "nuxt-disqus",
    "nuxt-schema-org",
    "@nuxtjs/google-adsense",
    "@nuxtjs/sitemap",
    "nuxt-og-image",
    "nuxt-gtag",
  ],

  $development: {
    // Dev-only. @nuxtjs/tailwindcss >= 6.14 (pulled in by @nuxt/ui) regenerates its config on every
    // `pages:extend`; on the pinned Nuxt 3.15.2 that re-triggers itself forever (hundreds of app
    // regenerations/min -> repeated "'manifest-route-rule' middleware already exists" warning, a
    // 100MB+ tailwind types file, dev server never answers). "strict" only reloads when the page or
    // component list really changes. Production / `nuxt generate` are not affected.
    tailwindcss: {
      experimental: { strictScanContentPaths: true },
    },
    // Dev has no builds to compare, so the app manifest is useless there. It also removes the leftover
    // "'manifest-route-rule' middleware already exists" warning (the middleware path is re-registered
    // with/without a file extension on each regeneration).
    experimental: { appManifest: false },
  },

  devServer: {
    port: 3000,
  },

  css: ["~/assets/css/terminal.css", "~/assets/css/blog.css", "~/assets/css/reset-disqus.css"],

  content: {
    highlight: {
      theme: {
        default: "github-light",
        dark: "github-dark",
      },
      // Languages used by the articles that Nuxt Content does not load by default.
      langs: [
        "json", "js", "ts", "html", "css", "vue", "shell", "bash", "md", "mdc",
        "yaml", "xml", "sql", "dart", "kotlin", "php", "ini", "nginx", "dockerfile",
      ],
    },
  },

  gtag: {
    id: "G-DTD922V4TP",
  },

  colorMode: {
    dataValue: "theme",
    fallback: "dark",
  },

  ogImage: {
    componentDirs: ["OgImage", "OgImageTemplate"],
    componentOptions: {
      global: true,
    },
    compatibility: {
      prerender: {
        chromium: false,
      },
    },
  },

  googleAdsense: {
    id: "ca-pub-6932222478244321",
    onPageLoad: false,
    pageLevelAds: false,
  },

  components: {
    dirs: [{ path: "./components", extensions: ["vue"], pathPrefix: false }],
  },

  nitro: {
    compatibilityDate: "2026-08-05",
    prerender: {
      routes: [
        "/",
        "/blog",
        "/p/project",
        "/p/about",
        ...publishedContent("./content/articles").map(({ slug }) => `/blog/${slug}`),
        ...publishedContent("./content/pages").map(({ slug }) => `/p/${slug}`),
        ...publishedContent("./content/projects").map(({ slug }) => `/projects/${slug}`),
      ],
    },
  },

  devtools: {
    timeline: {
      enabled: true,
    },
  },

  disqus: {
    shortname: "ambrizalofficialsblog",
  },

  sitemap: {
    excludeAppSources: true,
    urls: () => [
      {
        loc: "/",
        changefreq: "monthly",
        priority: 1,
      },
      {
        loc: "/blog",
        changefreq: "weekly",
        priority: 0.7,
      },
      {
        loc: "/p/project",
        changefreq: "monthly",
        priority: 1,
      },
      {
        loc: "/p/about",
        changefreq: "monthly",
        priority: 0.7,
      },
      ...publishedContent("./content/articles").map(({ slug, updatedAt }) => ({
        loc: `/blog/${slug}`,
        changefreq: "monthly",
        priority: 1,
        lastmod: updatedAt,
      })),
      ...publishedContent("./content/projects").map(({ slug, updatedAt }) => ({
        loc: `/projects/${slug}`,
        changefreq: "monthly",
        priority: 0.8,
        lastmod: updatedAt,
      })),
    ],
  },

  runtimeConfig: {
    public: {
      appUrl: process.env.NUXT_PUBLIC_APP_URL,
      assetUrl: process.env.NUXT_PUBLIC_ASSET_URL,
    },
  },

  site: {
    url: process.env.NUXT_PUBLIC_APP_URL || "http://localhost:3000",
  },

  schemaOrg: {
    identity: "Person",
  },

  image: {
    provider: "localEnhance",
    providers: {
      localEnhance: {
        name: "localEnhance",
        provider: "~/providers/image.ts",
      },
    },
  },

  compatibilityDate: "2026-12-14"
});