import fs from "fs";
import path from "path";
import { getAllEssays, getBookForEssay, getEssay, getThought, getThoughts, ESSAY_SECTIONS } from "@/lib/content";
import { getQuotes, formatDate, teaser } from "@/lib/site";
import { ThinkingGrid, type Section, type ThinkingItem } from "@/components/thinking-grid";
import { withBase } from "@/lib/base-path";
import { coverSlug } from "@/lib/cover-slug.mjs";
import spreads from "@/data/thinking-spreads.json";

/** The `description` Daniel wrote in a section's _index.md (e.g. "How do we learn?"). */
function sectionDescription(dir: string): string {
  const file = path.join(process.cwd(), "content", dir, "_index.md");
  if (!fs.existsSync(file)) return "";
  return /^description\s*=\s*"(.*)"\s*$/m.exec(fs.readFileSync(file, "utf-8"))?.[1] ?? "";
}

/** The sharp copy in public/covers (scripts/save-covers.mjs); the thumbnails in books.json are too small here. */
function localCover(title: string): string | undefined {
  const file = `/covers/${coverSlug(title)}.webp`;
  return fs.existsSync(path.join(process.cwd(), "public", file)) ? withBase(file) : undefined;
}

// Daniel's own intro to the essays (from his "Value Yonder" note in Reveries).
const INTRO =
  "Organized around a question, these are notes I took along the years - some fully original others citing learnings from books - as I try to have a definitive answer for them.";

const monthYear = (date: string) => formatDate(date, { month: "short", year: "numeric" });

/** Essays and thoughts as a magazine: a cover, then one spread per section. `initial` pre-selects a section. */
export async function ThinkingIndex({ initial = "all" }: { initial?: string }) {
  const essays: ThinkingItem[] = await Promise.all(
    getAllEssays().map(async (e) => {
      const book = getBookForEssay(e.slug);
      const full = await getEssay(e.section, e.slug);
      return {
        href: `/essays/${e.section}/${e.slug}`,
        slug: e.slug,
        title: e.title,
        date: e.date,
        dateLabel: `${formatDate(e.date)} · ${e.readingTime} min`,
        group: e.section,
        groupLabel: ESSAY_SECTIONS.find((s) => s.slug === e.section)?.label ?? e.section,
        monthLabel: monthYear(e.date),
        excerpt: e.description || teaser(full?.contentHtml ?? "", 170),
        opening: e.description || teaser(full?.contentHtml ?? "", 320),
        cover: book ? localCover(book.title) : undefined,
      };
    }),
  );
  const thoughts: ThinkingItem[] = await Promise.all(
    getThoughts().map(async (t) => {
      const html = (await getThought(t.slug))?.contentHtml ?? "";
      return {
        href: `/thoughts/${t.slug}`,
        slug: t.slug,
        title: t.title,
        date: t.date,
        dateLabel: `${formatDate(t.date)} · ${t.readingTime} min`,
        group: "thoughts",
        groupLabel: "Thoughts",
        monthLabel: monthYear(t.date),
        excerpt: teaser(html, 170),
        opening: teaser(html, 320),
      };
    }),
  );
  const items = [...essays, ...thoughts].sort((a, b) => (a.date < b.date ? 1 : -1));

  const allQuotes = getQuotes();
  const quote = (essay: string) => {
    const href = essay.startsWith("thoughts/") ? `/${essay}` : `/essays/${essay}`;
    const q = allQuotes.find((x) => x.href === href);
    if (!q) throw new Error(`thinking-spreads.json: no quote from "${essay}" in quotes.json`);
    return q;
  };

  const section = (id: keyof typeof spreads & Section["id"], label: string, dir: string): Section => {
    const { feature, quotes } = spreads[id];
    if (!items.some((i) => i.group === id && i.slug === feature)) {
      throw new Error(`thinking-spreads.json: no "${feature}" in ${id}`);
    }
    return { id, label, question: sectionDescription(dir), feature, quotes: quotes.map(quote) };
  };

  return (
    <div className="page mag">
      <ThinkingGrid
        items={items}
        intro={INTRO}
        coverQuote={quote(spreads.cover.quote)}
        sections={[
          ...ESSAY_SECTIONS.map((s) => section(s.slug, s.label, `essays/${s.slug}`)),
          section("thoughts", "Thoughts", "thoughts"),
        ]}
        initial={initial}
      />
    </div>
  );
}
