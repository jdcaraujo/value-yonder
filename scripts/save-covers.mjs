// Saves a sharp local cover for every book in data/featured-books.json, and for the books
// behind the feature essays in data/thinking-spreads.json, as
// public/covers/<slug>.webp. Tries several sources by ISBN and keeps the largest.
// Existing files are kept, so a cover can be replaced by hand:
//   node scripts/save-covers.mjs [--force]
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { coverSlug } from "../lib/cover-slug.mjs";

const read = (f) => JSON.parse(fs.readFileSync(path.join("data", f), "utf8"));
const books = read("books.json").flatMap((y) => y.books);
const OUT = path.join("public", "covers");
const force = process.argv.includes("--force");
fs.mkdirSync(OUT, { recursive: true });

function isbn10(isbn) {
  if (/^\d{9}[\dX]$/.test(isbn)) return isbn;
  if (!/^978\d{10}$/.test(isbn)) return "";
  const core = isbn.slice(3, 12);
  const check = (11 - ([...core].reduce((s, d, i) => s + d * (10 - i), 0) % 11)) % 11;
  return core + (check === 10 ? "X" : check);
}

async function load(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!res.ok) return null;
    const data = Buffer.from(await res.arrayBuffer());
    const { width, height } = await sharp(data).metadata();
    const ratio = height / width;
    return width >= 120 && ratio > 1.2 && ratio < 1.9 ? { data, width, height, url } : null;
  } catch {
    return null;
  }
}

const essayBooks = read("essay-books.json");
const featureBooks = Object.values(read("thinking-spreads.json")).map((s) => essayBooks[s.feature]).filter(Boolean);
const titles = [...new Set([...read("featured-books.json"), ...featureBooks])];

await Promise.all(
  titles.map(async (title) => {
    const book = books.find((b) => b.title === title);
    if (!book) throw new Error(`"${title}" is not in books.json`);
    const file = path.join(OUT, `${coverSlug(title)}.webp`);
    if (fs.existsSync(file) && !force) return;
    const id = /[?&]id=([^&]+)/.exec(book.cover)?.[1];
    const urls = [
      book.cover.replace(/-[SM]\.jpg/, "-L.jpg").replace(/\._S[XY]\d+_/, ""),
      id && `https://books.google.com/books/publisher/content/images/frontcover/${id}?fife=w800`,
      book.isbn && `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg?default=false`,
      isbn10(book.isbn) && `https://images-na.ssl-images-amazon.com/images/P/${isbn10(book.isbn)}.01.LZZZZZZZ.jpg`,
    ].filter(Boolean);
    const best = (await Promise.all(urls.map(load))).filter(Boolean).sort((a, b) => b.width - a.width)[0];
    if (!best) return console.log(`NONE   ${title}`);
    await sharp(best.data).resize({ width: 600, withoutEnlargement: true }).webp({ quality: 80 }).toFile(file);
    console.log(`${best.width}x${best.height}  ${new URL(best.url).host}  ${title.slice(0, 50)}`);
  }),
);
