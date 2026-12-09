#!/usr/bin/env node
// Finds covers for books in data/books.json that have none.
// Tries Open Library by ISBN, then Google Books by ISBN, then Google Books by
// title + author. A title/author search result is only accepted when its title
// and author match ours, so a wrong book never gets someone else's cover.
//
//   node scripts/fill-covers.mjs            # fill and write books.json
//   node scripts/fill-covers.mjs --dry-run  # just report

import fs from "node:fs";

const FILE = new URL("../data/books.json", import.meta.url);
const dry = process.argv.includes("--dry-run");
const years = JSON.parse(fs.readFileSync(FILE, "utf8"));

const norm = (s) =>
  (s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const mainTitle = (t) => norm(t.split(/\s*[:(–—]\s*/)[0]);
const words = (s) => new Set(norm(s).split(" ").filter((w) => w.length > 2));
const lastName = (a) => norm(a).split(" ").pop() || "";

function titleMatches(ours, theirs) {
  const a = mainTitle(ours), b = mainTitle(theirs);
  if (!a || !b) return false;
  if (a === b) return true;
  // A prefix match only counts when the shorter title is substantial ("e agora" must not match a dictionary).
  const [short, long] = a.length < b.length ? [a, b] : [b, a];
  if (short.length >= 12 && long.startsWith(short)) return true;
  // Otherwise most words must be shared, measured against the longer title.
  const A = words(a), B = words(b);
  const common = [...A].filter((w) => B.has(w)).length;
  return common / Math.max(A.size, B.size, 1) >= 0.6;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const opts = () => ({ headers: { "User-Agent": "valueyonder-covers/1.0" }, signal: AbortSignal.timeout(20000) });
// Google Books rate-limits unauthenticated clients hard; after its first 429
// the rest of the run uses Open Library only.
let googleOff = false;
async function getJson(url) {
  if (googleOff && url.includes("googleapis.com")) return null;
  try {
    const res = await fetch(url, opts());
    if (res.status === 429 && url.includes("googleapis.com")) { googleOff = true; console.log("  (Google Books rate-limited; Open Library only from here)"); return null; }
    return res.ok ? await res.json() : null;
  } catch { return null; }
}
async function exists(url) {
  try {
    // Open Library answers a missing cover with 404 (default=false) and a real one with a redirect.
    const res = await fetch(url, { ...opts(), method: "HEAD", redirect: "manual" });
    return res.status === 302 || res.status === 200;
  } catch { return false; }
}

const gbCover = (v) => {
  const l = v.volumeInfo?.imageLinks;
  const u = l?.thumbnail || l?.smallThumbnail;
  return u ? u.replace("http://", "https://").replace("&edge=curl", "") : null;
};

// Goodreads: public book pages (by ISBN) and search, best for Portuguese editions.
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36";
async function getHtml(url) {
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(20000) });
    return res.ok ? { html: await res.text(), url: res.url } : null;
  } catch { return null; }
}
const fullSize = (src) => src.replace(/\._[A-Z]{2}\d+_(?=\.jpg)/, "");
async function goodreadsByIsbn(isbn) {
  await sleep(800);
  const page = await getHtml(`https://www.goodreads.com/book/isbn/${isbn}`);
  if (!page || !page.url.includes("/book/show/")) return null;
  const img = page.html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  return img && !img.includes("nophoto") ? img : null;
}
async function goodreadsSearch(b) {
  await sleep(800);
  const q = `${mainTitle(b.title)} ${b.author && !/^(unknown|various)$/i.test(b.author) ? b.author : ""}`.trim();
  const page = await getHtml(`https://www.goodreads.com/search?q=${encodeURIComponent(q)}`);
  if (!page) return null;
  for (const row of page.html.split("<tr itemscope").slice(1, 8)) {
    const title = row.match(/class="bookTitle"[^>]*>\s*<span[^>]*>([^<]*)/)?.[1] ?? "";
    const author = row.match(/class="authorName"[^>]*><span itemprop="name">([^<]*)/)?.[1] ?? "";
    const img = row.match(/<img[^>]*src="([^"]+)"[^>]*class="bookCover"/)?.[1] ?? row.match(/class="bookCover"[^>]*src="([^"]+)"/)?.[1];
    const authorOk = !b.author || /^(unknown|various)$/i.test(b.author) || norm(author).includes(lastName(b.author));
    if (img && !img.includes("nophoto") && authorOk && titleMatches(b.title, title)) return { url: fullSize(img), title, author };
  }
  return null;
}

async function findCover(b) {
  const isbn = (b.isbn || "").replace(/[^0-9X]/gi, "");
  if (isbn.length === 10 || isbn.length === 13) {
    const ol = `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`;
    if (await exists(ol)) return { url: ol.replace("?default=false", ""), via: "openlibrary isbn" };
    const gr = await goodreadsByIsbn(isbn);
    if (gr) return { url: gr, via: "goodreads isbn" };
    const g = await getJson(`https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`);
    const hit = g?.items?.find((v) => gbCover(v));
    if (hit) return { url: gbCover(hit), via: "google isbn" };
  }
  // Title + author search, verified.
  const q = `intitle:${mainTitle(b.title)}${b.author ? `+inauthor:${lastName(b.author)}` : ""}`;
  const g = await getJson(`https://www.googleapis.com/books/v1/volumes?maxResults=10&q=${encodeURIComponent(q)}`);
  for (const v of g?.items ?? []) {
    const vi = v.volumeInfo || {};
    const authorOk = !b.author || (vi.authors || []).some((a) => norm(a).includes(lastName(b.author)));
    if (authorOk && titleMatches(b.title, vi.title || "") && gbCover(v)) return { url: gbCover(v), via: `google search: ${vi.title} / ${(vi.authors || []).join(", ")}` };
  }
  const ols = await getJson(
    `https://openlibrary.org/search.json?limit=10&fields=title,author_name,cover_i&title=${encodeURIComponent(mainTitle(b.title))}${b.author ? `&author=${encodeURIComponent(lastName(b.author))}` : ""}`
  );
  for (const d of ols?.docs ?? []) {
    const authorOk = !b.author || (d.author_name || []).some((a) => norm(a).includes(lastName(b.author)));
    if (d.cover_i && authorOk && titleMatches(b.title, d.title || "")) return { url: `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg`, via: `openlibrary search: ${d.title} / ${(d.author_name || []).join(", ")}` };
  }
  const grs = await goodreadsSearch(b);
  if (grs) return { url: grs.url, via: `goodreads search: ${grs.title} / ${grs.author}` };
  return null;
}

let found = 0, missing = [];
for (const y of years) {
  for (const b of y.books) {
    if (b.cover) continue;
    process.stdout.write(`… ${b.title.slice(0, 60)}\n`);
    const hit = await findCover(b);
    if (hit) { found++; console.log(`✓ ${b.title} — ${b.author}\n    ${hit.via}`); if (!dry) b.cover = hit.url; }
    else missing.push(`${b.title} — ${b.author}`);
    await sleep(250);
  }
}
console.log(`\nFound ${found}; still missing ${missing.length}:\n  ${missing.join("\n  ")}`);
if (!dry) fs.writeFileSync(FILE, JSON.stringify(years, null, 2));
