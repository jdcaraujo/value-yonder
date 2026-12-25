import fs from "fs";
import path from "path";
import { getBooks, type Book } from "./content";

// ─── Quotes (data/quotes.json) ────────────────────────────────────────────────
// Verbatim lines from Daniel's own essays ("<section>/<slug>") and thoughts ("thoughts/<slug>"). The site never shows copy he didn't write,
// so the build fails if a quote isn't found word for word in its essay.

export interface Quote {
  text: string;
  title: string;
  href: string;
}

export function getQuotes(): Quote[] {
  const filePath = path.join(process.cwd(), "data", "quotes.json");
  if (!fs.existsSync(filePath)) return [];
  const raw = JSON.parse(fs.readFileSync(filePath, "utf-8")) as Array<{ essay: string; text: string }>;
  return raw.map(({ essay, text }) => {
    const page = essay.startsWith("thoughts/") ? essay : `essays/${essay}`;
    const src = path.join(process.cwd(), "content", `${page}.md`);
    if (!fs.existsSync(src)) throw new Error(`quotes.json: nothing at content/${page}.md`);
    const body = fs.readFileSync(src, "utf-8");
    const needle = text.replace(/^…|…$/g, "");
    if (!body.includes(needle)) throw new Error(`quotes.json: quote not found verbatim in ${essay}: "${text.slice(0, 60)}…"`);
    const title = /^title\s*=\s*["'](.*)["']\s*$/m.exec(body)?.[1] ?? essay;
    return { text, title, href: `/${page}` };
  });
}

// ─── Reading stats ────────────────────────────────────────────────────────────

export interface ReadingStats {
  total: number;
  fiveStar: number;
  latest: Book | null;
  recent: Book[];
  lastFullYear: number;
  lastFullYearCount: number;
  perYear: Array<{ year: number; count: number }>;
  ratings: Array<{ stars: number; count: number }>;
}

export function getReadingStats(): ReadingStats {
  const years = getBooks();
  const books = years.flatMap((y) => y.books);
  const dated = books
    .filter((b) => /^\d{4}-\d{2}-\d{2}$/.test(b.dateRead || ""))
    .sort((a, b) => (a.dateRead < b.dateRead ? 1 : -1));

  const perYear = years
    .filter((y) => /^\d{4}$/.test(y.year) && Number(y.year) >= 2014)
    .map((y) => ({ year: Number(y.year), count: y.books.length }))
    .sort((a, b) => a.year - b.year);

  const lastFullYear = new Date().getFullYear() - 1;
  const ratings = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: books.filter((b) => b.rating === stars).length,
  }));

  return {
    total: books.length,
    fiveStar: ratings[0].count,
    latest: dated[0] ?? null,
    recent: dated.slice(0, 6),
    lastFullYear,
    lastFullYearCount: perYear.find((p) => p.year === lastFullYear)?.count ?? 0,
    perYear,
    ratings,
  };
}

/** Deterministic "cloth" colour for a book without a cover image. */
const CLOTHS = ["#7a2e22", "#24324a", "#1f3b2d", "#c9a24a", "#5c6b4a", "#a7552f", "#665579", "#3b5262"];
export function bookColor(title: string): string {
  let h = 0;
  for (let i = 0; i < title.length; i++) h = (h * 31 + title.charCodeAt(i)) >>> 0;
  return CLOTHS[h % CLOTHS.length];
}

// ─── Lab ──────────────────────────────────────────────────────────────────────

// Real, shipped experiments only. Descriptions: one or two plain sentences, facts or Daniel's own words.
export interface LabItem {
  id: string;
  title: { en: string; pt: string };
  tech: string;
  description: string;
  href: string;
  /** Another site: opens in a new tab. */
  offsite?: boolean;
  /** Played with inside its own tile (app/lab/page.tsx) instead of only linking out. */
  inline?: "ask" | "drum";
}

export const LAB: LabItem[] = [
  { id: "wine-radar", title: { en: "Wine Radar", pt: "Wine Radar" }, tech: "Django · HTMX", description: "Discover new wines and, through them, the people who make them, the territory and the history behind each bottle.", href: "https://radar.wine", offsite: true },
  { id: "ask", title: { en: "Ask my essays", pt: "Pergunta aos meus ensaios" }, tech: "Word vectors", description: "Ask a question and get passages from my essays, word for word. The search runs in your browser, so your question isn’t sent anywhere.", href: "/lab#ask", inline: "ask" },
  { id: "drum-coach", title: { en: "Drum Coach", pt: "Drum Coach" }, tech: "React · Web Audio", description: "A practice app for rudiments, limb independence and timing. It uses spaced repetition to pick what to practise next.", href: "https://jdcaraujo.github.io/drum-coach/", offsite: true, inline: "drum" },
];

// ─── Article helpers ──────────────────────────────────────────────────────────

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;|&#\d+;/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Gives every <h2> an id and returns the list for an "On this page" menu. */
export function withHeadingIds(html: string): { html: string; toc: Array<{ id: string; text: string }> } {
  const toc: Array<{ id: string; text: string }> = [];
  const used = new Set<string>();
  // The page title is the only h1; a "# Heading" in the markdown becomes a section.
  const out = html.replace(/<(\/?)h1>/g, "<$1h2>").replace(/<h2>([\s\S]*?)<\/h2>/g, (_m, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, "").trim();
    let id = slugify(text) || "section";
    while (used.has(id)) id += "-2";
    used.add(id);
    toc.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { html: out, toc };
}

/**
 * A teaser for a card: the first real paragraph of the article (skips
 * headings, "Link:"/"Quote:" lines and other short labels).
 */
export function teaser(html: string, maxLen = 140): string {
  const paras = [...html.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) =>
    m[1].replace(/<[^>]+>/g, "").replace(/&quot;/g, "\"").replace(/&#x27;|&#39;/g, "’").replace(/\s+/g, " ").trim(),
  );
  const text = paras.find((p) => p.length >= 80 && !/^(link|quote|source)\s*:/i.test(p)) ?? paras[0] ?? "";
  if (text.length <= maxLen) return text;
  const cut = text.lastIndexOf(" ", maxLen);
  return text.slice(0, cut > 0 ? cut : maxLen) + "…";
}

export function formatDate(date: string, opts: Intl.DateTimeFormatOptions = { year: "numeric", month: "short", day: "numeric" }) {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-GB", opts);
}
