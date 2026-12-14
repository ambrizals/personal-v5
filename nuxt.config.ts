import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";

// https://nuxt.com/docs/api/configuration/nuxt-config

/**
 * Slugs (filename without `.md`) + lastmod of files whose frontmatter is `published !== false`.
 * Indonesian (default locale) lives in `./content/<name>`, English in `./content/en/<name>`
 * (Nuxt Content v2 reads the locale from the first path segment). Each slug is returned once
 * with the locales that have a file for it.
 */
function publishedContent(dir: string): { slug: string; updatedAt?: string; locales: string[] }[] {
  const bySlug = new Map<string, { slug: string; updatedAt?: string; locales: string[] }>();
  const name = dir.replace(/^\.\/content\//, "");
  for (const [locale, folder] of [["id", dir], ["en", `./content/en/${name}`]] as const) {
    if (!existsSync(folder)) continue;
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
      const { data } = matter(readFileSync(join(folder, entry.name), "utf-8"));
      if (data.published === false) continue;
      const slug = entry.name.replace(/\.md$/, "");
      const item = bySlug.get(slug) ?? { slug, updatedAt: data.updatedAt, locales: [] };
      item.locales.push(locale);
      item.updatedAt = item.updatedAt ?? data.updatedAt;
      bySlug.set(slug, item);
    }
  }
  return [...bySlug.values()];
}

/** Route prefix for a locale: Indonesian is the default and unprefixed. */
const localePrefix = (locale: string) => (locale === "id" ? "" : `/${locale}`);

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
    "@nuxtjs/i18n",
  ],

  i18n: {
    // Indonesian keeps today's URLs; English lives under /en. No browser-language redirect:
    // this is a static site and canonical URLs must stay stable.
    strategy: "prefix_except_default",
    defaultLocale: "id",
    detectBrowserLanguage: false,
    baseUrl: process.env.NUXT_PUBLIC_APP_URL || "http://localhost:3000",
    // Keep locale files in ./locales (v9 would otherwise look in ./i18n/locales).
    restructureDir: false,
    langDir: "locales",
    bundle: { optimizeTranslationDirective: false },
    locales: [
      { code: "id", language: "id-ID", name: "Indonesia", file: "id.json" },
      { code: "en", language: "en-US", name: "English", file: "en.json" },
    ],
  },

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
    // `content/en/**` = English; everything else is Indonesian (default).
    defaultLocale: "id",
    locales: ["id", "en"],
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
        "/en",
        "/en/blog",
        "/en/p/project",
        "/en/p/about",
        // Blog articles exist only in Indonesian, but /en/blog/<slug> shows them with a notice.
        ...publishedContent("./content/articles").flatMap(({ slug }) => [`/blog/${slug}`, `/en/blog/${slug}`]),
        ...publishedContent("./content/pages").flatMap(({ slug, locales }) =>
          locales.map((l) => `${localePrefix(l)}/p/${slug}`)
        ),
        ...publishedContent("./content/projects").flatMap(({ slug, locales }) =>
          locales.map((l) => `${localePrefix(l)}/projects/${slug}`)
        ),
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
    // One /sitemap.xml (the old URL is linked from robots/search engines); hreflang alternatives are listed explicitly below.
    autoI18n: false,
    excludeAppSources: true,
    urls: () => {
      const alt = (path: string, locales: string[]) =>
        locales.length > 1
          ? locales.map((l) => ({ hreflang: l === "id" ? "id-ID" : "en-US", href: `${localePrefix(l)}${path}` }))
          : undefined;
      const both = ["id", "en"];
      const staticPages = (path: string, changefreq: string, priority: number) =>
        both.map((l) => ({
          loc: `${localePrefix(l)}${path}` || "/",
          changefreq,
          priority,
          alternatives: alt(path, both),
        }));
      return [
        ...staticPages("/", "monthly", 1),
        // The blog is Indonesian only, so the English list page is not advertised.
        { loc: "/blog", changefreq: "weekly", priority: 0.7 },
        ...staticPages("/p/project", "monthly", 1),
        ...staticPages("/p/about", "monthly", 0.7),
        ...publishedContent("./content/articles").map(({ slug, updatedAt }) => ({
          loc: `/blog/${slug}`,
          changefreq: "monthly",
          priority: 1,
          lastmod: updatedAt,
        })),
        ...publishedContent("./content/projects").flatMap(({ slug, updatedAt, locales }) =>
          locales.map((l) => ({
            loc: `${localePrefix(l)}/projects/${slug}`,
            changefreq: "monthly",
            priority: 0.8,
            lastmod: updatedAt,
            alternatives: alt(`/projects/${slug}`, locales),
          }))
        ),
      ];
    },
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