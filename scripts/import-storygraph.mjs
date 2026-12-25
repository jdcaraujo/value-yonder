#!/usr/bin/env node
// Merges a StoryGraph library export (CSV) into data/books.json.
//
// StoryGraph has no API and every list needs a login, so the export is the
// way in: app.thestorygraph.com → Manage Account → Export StoryGraph Library.
//
//   node scripts/import-storygraph.mjs <export.csv> [--dry-run]
//   node scripts/fill-covers.mjs        # then find covers for new books
//
// Only "read" books are imported. Existing books (matched by ISBN, else by
// title + author surname) keep their cover and review; their rating and read
// date are refreshed from StoryGraph. New books are added without a cover.

import fs from "node:fs";

const [csvPath] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const dry = process.argv.includes("--dry-run");
if (!csvPath) {
  console.error("Usage: node scripts/import-storygraph.mjs <export.csv> [--dry-run]");
  process.exit(1);
}
const FILE = new URL("../data/books.json", import.meta.url);

// RFC 4180 CSV: quoted fields may hold commas, quotes ("") and newlines.
function parseCsv(text) {
  const rows = [];
  let row = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows.filter((r) => r.some((f) => f.trim()));
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}

const norm = (s) =>
  (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const mainTitle = (t) => norm((t || "").split(/\s*[:(–—]\s*/)[0]);
// "Various authors" (StoryGraph) and "Various" are the same author.
const surname = (a) => norm((a || "").split(",")[0]).replace(/^various authors$/, "various").split(" ").pop() || "";
const key = (title, author) => `${mainTitle(title)}|${surname(author)}`;
const isbnOf = (s) => {
  const d = (s || "").replace(/[^0-9X]/gi, "");
  return d.length === 10 || d.length === 13 ? d : "";
};
// "2024/01/22" or "2024-01-22" -> "2024-01-22"
const isoDate = (s) => {
  const m = (s || "").match(/(\d{4})[/-](\d{1,2})[/-](\d{1,2})/);
  return m ? `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}` : "";
};
const FORMATS = { paperback: "paperback", hardcover: "hardcover", digital: "digital", ebook: "digital", audio: "audio", audiobook: "audio" };

const rows = parseCsv(fs.readFileSync(csvPath, "utf8"));
if (!rows.length || !("Title" in rows[0]) || !("Read Status" in rows[0])) {
  console.error("This doesn't look like a StoryGraph export (no Title / Read Status columns).");
  process.exit(1);
}

const years = JSON.parse(fs.readFileSync(FILE, "utf8"));
const books = years.flatMap((y) => y.books);
const byIsbn = new Map(books.filter((b) => isbnOf(b.isbn)).map((b) => [isbnOf(b.isbn), b]));
const byKey = new Map(books.map((b) => [key(b.title, b.author), b]));

let added = [], updated = 0;
for (const r of rows) {
  if (norm(r["Read Status"]) !== "read") continue;
  const title = r.Title;
  const author = (r.Authors || "").split(",")[0].trim();
  const isbn = isbnOf(r["ISBN/UID"]);
  const dateRead = isoDate(r["Last Date Read"]) || isoDate((r["Dates Read"] || "").split("-").pop());
  const stars = parseFloat(r["Star Rating"]);
  const rating = Number.isFinite(stars) ? Math.round(stars) : null;

  // StoryGraph sometimes lists a translator or editor first, so try every author.
  const authors = (r.Authors || "").split(",");
  const existing = (isbn && byIsbn.get(isbn)) || authors.map((a) => byKey.get(key(title, a))).find(Boolean);
  if (existing) {
    if (rating !== null && existing.rating !== rating) { existing.rating = rating; updated++; }
    if (dateRead && existing.dateRead !== dateRead) { existing.dateRead = dateRead; updated++; }
    if (!existing.isbn && isbn) existing.isbn = isbn;
    if (!existing.author && author) existing.author = author;
    continue;
  }
  const book = {
    title,
    author,
    cover: "",
    rating,
    dateRead,
    tags: (r.Tags || "").split(",").map((t) => t.trim()).filter(Boolean),
    review: (r.Review || "").replace(/<[^>]+>/g, "").trim(),
    format: FORMATS[norm(r.Format)] ?? "",
    isbn,
  };
  books.push(book);
  byKey.set(key(title, author), book);
  added.push(`${dateRead || "undated"}  ${title} — ${author}`);
}

// Regroup by year read (newest first), newest book first within a year.
const groups = new Map();
for (const b of books) {
  const y = b.dateRead ? b.dateRead.slice(0, 4) : "Unknown";
  if (!groups.has(y)) groups.set(y, []);
  groups.get(y).push(b);
}
const out = [...groups.entries()]
  .sort(([a], [b]) => (a === "Unknown" ? 1 : b === "Unknown" ? -1 : Number(b) - Number(a)))
  .map(([year, list]) => ({ year, books: list.sort((a, b) => (a.dateRead < b.dateRead ? 1 : a.dateRead > b.dateRead ? -1 : 0)) }));

console.log(`Added ${added.length}, ${updated} field updates on existing books.`);
if (added.length) console.log("  " + added.sort().reverse().join("\n  "));
if (!dry) {
  fs.writeFileSync(FILE, JSON.stringify(out, null, 2));
  console.log("Wrote data/books.json. Now run: node scripts/fill-covers.mjs");
}
