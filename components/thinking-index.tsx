import { getAllEssays, getThoughts, ESSAY_SECTIONS } from "@/lib/content";
import { getBeliefs, formatDate } from "@/lib/site";
import { ThinkingGrid, type ThinkingItem, type Filter } from "@/components/thinking-grid";

const SECTION_PT: Record<string, string> = {
  "on-learning": "Sobre aprender",
  "on-progress": "Sobre o progresso",
  "on-prosperity": "Sobre a prosperidade",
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

  const filters: Filter[] = [
    { id: "all", en: "All", pt: "Tudo", count: items.length },
    ...ESSAY_SECTIONS.map((s) => ({
      id: s.slug,
      en: s.label,
      pt: SECTION_PT[s.slug] ?? s.label,
      count: items.filter((i) => i.group === s.slug).length,
    })),
    { id: "thoughts", en: "Thoughts", pt: "Pensamentos", count: thoughts.length },
  ];

  return (
    <div className="page">
      <ThinkingGrid items={items} beliefs={getBeliefs()} filters={filters} initial={initial} />
    </div>
  );
}
