#!/usr/bin/env node
/**
 * One-time database → markdown export script.
 *
 * Converts the MySQL `articles` and `pages` tables into `content/articles/*.md`
 * and `content/pages/*.md` files (YAML frontmatter mirrors the DB columns,
 * filename == slug) and mirrors a local `storage/` directory into `public/ias/`.
 *
 * Usage (must be run while DB dependencies are still installed):
 *
 *   node --env-file=.env scripts/export-db.ts
 *
 * Environment variables used (see .env.example):
 *   DATABASE_HOST, DATABASE_PORT, DATABASE_NAME, DATABASE_USER, DATABASE_PASSWORD
 *
 * The script prints a summary (counts, slug collisions, empty content,
 * published values) so the export can be verified against production before
 * the database layer is removed.
 */
import mysql from "mysql2/promise";
import matter from "gray-matter";
import { cp, mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const ARTICLE_DIR = join(ROOT, "content", "articles");
const PAGE_DIR = join(ROOT, "content", "pages");
/** Old CDN root (what used to be mounted as `storage/`). Override with CDN_DIR. */
const CDN_DIR =
  process.env.CDN_DIR ?? join(homedir(), "Downloads/admin/public_html/cdn");
const IAS_DIR = join(ROOT, "public", "ias");
/** Only these CDN sub-folders are shipped. `bbd/`, `bbdfe/` etc. belong to other apps. */
const ASSET_DIRS = ["cover", "thumbnails", "posts"];
const missingAssets = new Set<string>();

interface ArticleRow {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  content: string | null;
  cover: string | null;
  thumbnail: string | null;
  created_at: Date;
  updated_at: Date;
  published: number | boolean;
}

interface PageRow {
  id: number;
  title: string;
  slug: string;
  description: string;
  content: string | null;
  published: number | boolean;
  created_at: Date;
  updated_at: Date;
}

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}

function toIso(value: Date | string | null | undefined): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString();
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toISOString();
}

function toBool(value: number | boolean | null | undefined): boolean {
  return value === true || value === 1 || value === "1";
}

/** Make a slug safe to use as a filename. */
function safeSlug(slug: string): string {
  const safe = slug.replace(/[^a-z0-9_-]+/gi, "-").replace(/-{2,}/g, "-").replace(/^-+|-+$/g, "");
  return safe || "untitled";
}

async function copyAssets() {
  for (const dir of ASSET_DIRS) {
    const from = join(CDN_DIR, dir);
    if (!existsSync(from)) {
      console.warn(`[assets] missing ${from}`);
      continue;
    }
    await cp(from, join(IAS_DIR, dir), { recursive: true, force: true });
    console.log(`[assets] ${from} → public/ias/${dir}`);
  }
  // OG image logo + the few /img/ files that exist.
  const logo = join(CDN_DIR, "assets", "Logo_Apps_White.png");
  if (existsSync(logo)) {
    await mkdir(join(IAS_DIR, "assets"), { recursive: true });
    await cp(logo, join(IAS_DIR, "assets", "Logo_Apps_White.png"));
  }
  const img = join(CDN_DIR, "assets", "img");
  if (existsSync(img)) await cp(img, join(IAS_DIR, "img"), { recursive: true, force: true });
}

/** gray-matter (js-yaml) cannot dump `undefined` values. */
function clean(obj: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));
}

/** Does `/ias/<folder>/<file>` exist in the copied assets? */
function hasAsset(folder: string, file: string | null | undefined): boolean {
  return !!file && existsSync(join(IAS_DIR, folder, file));
}

/** Point old CDN URLs at the self-hosted /ias folder and flag missing files. */
function rewriteBody(body: string, slug: string): string {
  // Internal absolute links → relative (old /blog/read/<slug> URLs became /blog/<slug>).
  body = body
    .replace(/https?:\/\/(?:www\.)?ambrizal\.net\/blog\/read\//g, "/blog/")
    .replace(/https?:\/\/(?:www\.)?ambrizal\.net\/ias\//g, "/ias/");
  return body.replace(
    /(?:https?:\/\/cbs\.ambrizal\.net)?\/?(?:ias\/)?\b(posts|img|cover|thumbnails)\/((?:[^()\s"'<>]|\([^()\s]*\))+)/g,
    (match, folder: string, rest: string, offset: number, whole: string) => {
      // Only rewrite things that were explicitly CDN/ias URLs, not arbitrary "posts/" text.
      if (!/cbs\.ambrizal\.net|\/ias\//.test(match)) return match;
      let decoded = rest;
      try { decoded = decodeURIComponent(rest); } catch {}
      if (!hasAsset(folder, decoded)) missingAssets.add(`${slug}: ${folder}/${decoded}`);
      return `/ias/${folder}/${rest}`;
    }
  );
}

async function main() {
  const connection = await mysql.createConnection({
    host: required("DATABASE_HOST", "localhost"),
    port: Number(required("DATABASE_PORT", "3306")),
    user: required("DATABASE_USER"),
    password: required("DATABASE_PASSWORD", ""),
    database: required("DATABASE_NAME"),
  });

  try {
    const [articles] = await connection.query<ArticleRow[]>(
      "SELECT id, title, slug, description, content, cover, thumbnail, created_at, updated_at, published FROM articles ORDER BY created_at"
    );
    const [pages] = await connection.query<PageRow[]>(
      "SELECT id, title, slug, description, content, published, created_at, updated_at FROM pages ORDER BY created_at"
    );
    const [tagRows] = await connection.query<{ article_id: number; label: string }[]>(
      "SELECT ta.article_id AS article_id, t.label AS label FROM tag_articles ta JOIN tags t ON t.id = ta.tag_id"
    );

    const tagsByArticle = new Map<number, string[]>();
    for (const row of tagRows) {
      const tags = tagsByArticle.get(row.article_id) ?? [];
      tags.push(row.label);
      tagsByArticle.set(row.article_id, tags);
    }

    await copyAssets(); // before the loops so hasAsset() can see the files
    await mkdir(ARTICLE_DIR, { recursive: true });
    await mkdir(PAGE_DIR, { recursive: true });

    const collisions = new Set<string>();
    const seen = new Set<string>();

    console.log(`\n=== Articles (${articles.length}) ===`);
    for (const article of articles) {
      const filename = safeSlug(article.slug);
      if (seen.has(filename)) {
        collisions.add(filename);
        console.warn(`  ! slug collision: "${filename}" (id=${article.id})`);
      }
      seen.add(filename);

      const frontmatter: Record<string, unknown> = {
        title: article.title,
        description: article.description ?? "",
        date: toIso(article.created_at),
        updatedAt: toIso(article.updated_at),
        cover: hasAsset("cover", article.cover) ? article.cover : undefined,
        thumbnail: hasAsset("thumbnails", article.thumbnail) ? article.thumbnail : undefined,
        published: toBool(article.published),
      };

      const tags = tagsByArticle.get(article.id);
      if (tags && tags.length > 0) {
        frontmatter.tags = tags;
      }

      const file = matter.stringify(rewriteBody(article.content ?? "", filename), clean(frontmatter));
      await writeFile(join(ARTICLE_DIR, `${filename}.md`), file, "utf-8");
      console.log(
        `  ✓ ${filename}.md (published=${frontmatter.published}${article.content?.trim() ? "" : ", EMPTY BODY"})`
      );
    }

    seen.clear();
    console.log(`\n=== Pages (${pages.length}) ===`);
    for (const page of pages) {
      const filename = safeSlug(page.slug);
      if (seen.has(filename)) {
        collisions.add(filename);
        console.warn(`  ! slug collision: "${filename}" (id=${page.id})`);
      }
      seen.add(filename);

      const frontmatter: Record<string, unknown> = {
        title: page.title,
        description: page.description ?? "",
        date: toIso(page.created_at),
        updatedAt: toIso(page.updated_at),
        published: toBool(page.published),
      };

      const file = matter.stringify(rewriteBody(page.content ?? "", filename), clean(frontmatter));
      await writeFile(join(PAGE_DIR, `${filename}.md`), file, "utf-8");
      console.log(
        `  ✓ ${filename}.md (published=${frontmatter.published}${page.content?.trim() ? "" : ", EMPTY BODY"})`
      );
    }

    const publishedArticles = articles.filter((a) => toBool(a.published)).length;
    const publishedPages = pages.filter((p) => toBool(p.published)).length;
    const emptyArticles = articles.filter((a) => !a.content?.trim()).length;
    const emptyPages = pages.filter((p) => !p.content?.trim()).length;

    console.log(`\n=== Summary ===`);
    console.log(`  articles exported : ${articles.length} (published: ${publishedArticles})`);
    console.log(`  pages exported    : ${pages.length} (published: ${publishedPages})`);
    console.log(`  empty bodies      : ${emptyArticles} article(s), ${emptyPages} page(s)`);
    console.log(`  slug collisions   : ${collisions.size > 0 ? [...collisions].join(", ") : "none"}`);
    console.log(`  missing assets    : ${missingAssets.size}`);
    for (const m of missingAssets) console.log(`    - ${m}`);
    console.log(
      `  → compare the exported counts above against production before deleting the DB layer.`
    );
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  console.error("[export] failed:", error);
  process.exit(1);
});
