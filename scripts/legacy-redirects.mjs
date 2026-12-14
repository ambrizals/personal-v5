// GitHub Pages has no server-side redirects (`public/_redirects` is ignored), so write static
// redirect pages for the legacy URLs instead:
//   /blog/read/<slug>  ->  /blog/<slug>   (old Disqus-era article URLs)
//   /sitemap           ->  /sitemap.xml
// Usage: node scripts/legacy-redirects.mjs <output-dir>   (e.g. .output/public)
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";

const outDir = process.argv[2];
if (!outDir || !existsSync(outDir)) {
  console.error("Usage: node scripts/legacy-redirects.mjs <existing-output-dir>");
  process.exit(1);
}
const siteUrl = (process.env.NUXT_PUBLIC_APP_URL || "").replace(/\/$/, "");

function page(to) {
  const href = `${siteUrl}${to}`;
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>Redirecting…</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${href}">
<meta http-equiv="refresh" content="0; url=${to}">
<script>location.replace(${JSON.stringify(to)} + location.search + location.hash)</script>
</head>
<body><p>Redirecting to <a href="${to}">${href}</a>…</p></body>
</html>
`;
}

function write(path, to) {
  const dir = join(outDir, path);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "index.html");
  if (existsSync(file)) return false; // never overwrite a real page
  writeFileSync(file, page(to));
  return true;
}

let count = 0;
const articlesDir = "./content/articles";
for (const entry of readdirSync(articlesDir, { withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
  const { data } = matter(readFileSync(join(articlesDir, entry.name), "utf-8"));
  if (data.published === false) continue;
  const slug = entry.name.replace(/\.md$/, "");
  if (write(`blog/read/${slug}`, `/blog/${slug}`)) count++;
}
if (write("sitemap", "/sitemap.xml")) count++;
console.log(`legacy-redirects: wrote ${count} redirect pages into ${outDir}`);
