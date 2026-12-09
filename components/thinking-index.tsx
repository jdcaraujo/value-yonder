import fs from "fs";
import path from "path";
import { getAllEssays, getThoughts, ESSAY_SECTIONS } from "@/lib/content";
import { getQuotes, formatDate } from "@/lib/site";
import { ThinkingGrid, type ThinkingItem, type Filter } from "@/components/thinking-grid";

const SECTION_PT: Record<string, string> = {
  "on-learning": "Sobre aprender",
  "on-progress": "Sobre o progresso",
  "on-prosperity": "Sobre a prosperidade",
};

/** The `description` Daniel wrote in a section's _index.md (e.g. "How do we learn?"). */
function sectionDescription(dir: string): string {
  const file = path.join(process.cwd(), "content", dir, "_index.md");
  if (!fs.existsSync(file)) return "";
  return /^description\s*=\s*"(.*)"\s*$/m.exec(fs.readFileSync(file, "utf-8"))?.[1] ?? "";
}

// PT versions of Daniel's section descriptions; keep in sync with the _index.md files.
const INTRO_PT: Record<string, string> = {
  "How do we learn?": "Como aprendemos?",
  "How to improve the human condition?": "Como melhorar a condição humana?",
  "How to best organise societies?": "Como organizar melhor as sociedades?",
  "Random thoughts, clustered by themes instead of dates.": "Pensamentos soltos, agrupados por temas em vez de datas.",
};

// Daniel's own intro to the essays (from his "Value Yonder" note in Reveries).
const ALL_INTRO = {
  en: "Organized around a question, these are notes I took along the years - some fully original others citing learnings from books - as I try to have a definitive answer for them.",
  pt: "Organizadas em torno de uma pergunta, são notas que fui tomando ao longo dos anos — algumas totalmente originais, outras com aprendizagens de livros — enquanto tento encontrar uma resposta definitiva para elas.",
};

/** Essays and thoughts in one bento index. `initial` pre-selects a filter. */
export function ThinkingIndex({ initial = "all" }: { initial?: string }) {
  const essays = getAllEssays();
  const thoughts = getThoughts();

  const items: ThinkingItem[] = [
    ...essays.map((e) => ({
      kind: "essay" as const,
      href: `/essays/${e.section}/${e.slug}`,
      title: e.title,
      date: e.date,
      dateLabel: `${formatDate(e.date)} · ${e.readingTime} min`,
      group: e.section,
      groupLabel: ESSAY_SECTIONS.find((s) => s.slug === e.section)?.label ?? e.section,
      excerpt: e.description,
    })),
    ...thoughts.map((t) => ({
      kind: "thought" as const,
      href: `/thoughts/${t.slug}`,
      title: t.title,
      date: t.date,
      dateLabel: `${formatDate(t.date)} · ${t.readingTime} min`,
      group: "thoughts",
      groupLabel: "Thought",
    })),
  ].sort((a, b) => (a.date < b.date ? 1 : -1));

  const intro = (dir: string) => {
    const en = sectionDescription(dir);
    return { en, pt: INTRO_PT[en] ?? en };
  };

  const filters: Filter[] = [
    { id: "all", en: "All", pt: "Tudo", count: items.length, intro: ALL_INTRO },
    ...ESSAY_SECTIONS.map((s) => ({
      id: s.slug,
      en: s.label,
      pt: SECTION_PT[s.slug] ?? s.label,
      count: items.filter((i) => i.group === s.slug).length,
      intro: intro(`essays/${s.slug}`),
    })),
    { id: "thoughts", en: "Thoughts", pt: "Pensamentos", count: thoughts.length, intro: intro("thoughts") },
  ];

  return (
    <div className="page">
      <ThinkingGrid items={items} quotes={getQuotes()} filters={filters} initial={initial} />
    </div>
  );
}
