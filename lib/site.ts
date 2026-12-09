import fs from "fs";
import path from "path";
import { getBooks, type Book } from "./content";

// ─── Beliefs (data/thinking.json) ─────────────────────────────────────────────

export interface Belief {
  id: string;
  domain: string;
  thesis: string;
}

export function getBeliefs(): Belief[] {
  const filePath = path.join(process.cwd(), "data", "thinking.json");
  if (!fs.existsSync(filePath)) return [];
  const raw = JSON.parse(fs.readFileSync(filePath, "utf-8")) as Array<{
    domain: string;
    entries: Array<{ id: string; thesis: string }>;
  }>;
  return raw.flatMap((d) => d.entries.map((e) => ({ id: e.id, domain: d.domain, thesis: e.thesis })));
}

/** One belief from each of the first `n` domains, for rotating tiles. */
export function getBeliefSampler(n = 3): Belief[] {
  const all = getBeliefs();
  const seen = new Set<string>();
  const picked: Belief[] = [];
  for (const b of all) {
    if (seen.has(b.domain)) continue;
    seen.add(b.domain);
    picked.push(b);
    if (picked.length === n) break;
  }
  return picked;
}

/** A stable belief for a page, so each article shows the same one every build. */
export function pickBelief(seed: string): Belief | undefined {
  const all = getBeliefs();
  if (all.length === 0) return undefined;
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return all[h % all.length];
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

export type LabStatus = "live" | "progress" | "idea";

export interface LabItem {
  id: string;
  title: { en: string; pt: string };
  blurb: { en: string; pt: string };
  status: LabStatus;
  tech: string;
  href?: string;
  /** Plain <a> for files in public/ (not a Next route). */
  external?: boolean;
}

export const LAB: LabItem[] = [
  {
    id: "bookshelf",
    title: { en: "3D Bookshelf", pt: "Estante 3D" },
    blurb: {
      en: "Every book I’ve logged, as shelves you can browse book by book.",
      pt: "Todos os livros que registei, em prateleiras que se exploram livro a livro.",
    },
    status: "live",
    tech: "CSS 3D",
    href: "/reading#shelf",
  },
  {
    id: "starfield",
    title: { en: "Starfield", pt: "Céu estrelado" },
    blurb: {
      en: "The old homepage sky, shooting stars included. Kept as a piece of the archive.",
      pt: "O céu da antiga página inicial, com estrelas cadentes. Guardado como peça do arquivo.",
    },
    status: "live",
    tech: "Canvas",
    href: "/lab/starfield",
  },
  {
    id: "kit",
    title: { en: "UI kit", pt: "Kit de interface" },
    blurb: {
      en: "The components and tokens behind my small apps.",
      pt: "Os componentes e tokens por trás das minhas pequenas apps.",
    },
    status: "live",
    tech: "CSS",
    href: "/kit/",
    external: true,
  },
  {
    id: "redesign",
    title: { en: "This redesign", pt: "Este redesign" },
    blurb: {
      en: "Ten directions in an afternoon, one picked, built with Claude.",
      pt: "Dez direções numa tarde, uma escolhida, construída com o Claude.",
    },
    status: "progress",
    tech: "Claude",
  },
  {
    id: "photo-map",
    title: { en: "Photo map", pt: "Mapa de fotografias" },
    blurb: {
      en: "Every Seeing photo pinned where it was taken.",
      pt: "Cada fotografia do Ver, marcada onde foi tirada.",
    },
    status: "idea",
    tech: "Maps",
  },
  {
    id: "ask",
    title: { en: "Ask the site", pt: "Pergunta ao site" },
    blurb: {
      en: "Questions answered from my essays and reading notes, with sources.",
      pt: "Respostas a partir dos meus ensaios e notas de leitura, com fontes.",
    },
    status: "idea",
    tech: "LLM",
  },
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
  const out = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_m, inner: string) => {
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
