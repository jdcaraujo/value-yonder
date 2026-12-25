// The old Hugo site served essays at /essays/<slug>/; the Next.js site uses
// /essays/<section>/<slug>/. A static export can't issue server redirects, so
// this writes a meta-refresh stub at each old URL after `next build`.
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ESSAYS_DIR = path.join(ROOT, "content", "essays");
const OUT_DIR = path.join(ROOT, "out");
const SITE_URL = "https://valueyonder.com";
// On GitHub Pages the site lives under a sub-path; send visitors there, keep the canonical on valueyonder.com
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

if (!fs.existsSync(OUT_DIR)) {
  console.error("out/ not found — run `next build` first");
  process.exit(1);
}

let count = 0;
function writeStub(oldPath, newPath) {
  const canonicalUrl = `${SITE_URL}${newPath}`;
  const newUrl = BASE_PATH ? `${BASE_PATH}${newPath}` : canonicalUrl;
  const stubDir = path.join(OUT_DIR, oldPath);
  if (fs.existsSync(path.join(stubDir, "index.html"))) return; // never clobber a real page
  fs.mkdirSync(stubDir, { recursive: true });
  fs.writeFileSync(
    path.join(stubDir, "index.html"),
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Redirecting…</title>
<link rel="canonical" href="${canonicalUrl}">
<meta http-equiv="refresh" content="0; url=${newUrl}">
<meta name="robots" content="noindex">
</head>
<body><p>This page moved to <a href="${newUrl}">${newUrl}</a>.</p></body>
</html>
`
  );
  count++;
}

for (const section of fs.readdirSync(ESSAYS_DIR)) {
  const sectionDir = path.join(ESSAYS_DIR, section);
  if (!fs.statSync(sectionDir).isDirectory()) continue;
  for (const file of fs.readdirSync(sectionDir)) {
    if (!file.endsWith(".md") || file === "_index.md") continue;
    const slug = file.replace(/\.md$/, "");
    writeStub(`essays/${slug}`, `/essays/${section}/${slug}/`);
  }
}

// Essays that became thoughts: old section and slug, now at /thoughts/<slug>/.
const MOVED_TO_THOUGHTS = [
  ["on-prosperity", "pricing-power"],
  ["on-progress", "rent-dissipation"],
];
for (const [section, slug] of MOVED_TO_THOUGHTS) {
  writeStub(`essays/${section}/${slug}`, `/thoughts/${slug}/`);
  writeStub(`essays/${slug}`, `/thoughts/${slug}/`);
}

console.log(`redirect-stubs: wrote ${count} redirects`);
