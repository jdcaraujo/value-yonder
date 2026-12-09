import Link from "next/link";
import { T } from "@/components/t";
import { LAB, type LabItem, type LabStatus } from "@/lib/site";
import { withBase } from "@/lib/base-path";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Lab — Value Yonder",
  description: "Small web experiments, designed and built with AI.",
  path: "/lab",
});

const STATUS: Record<LabStatus, { en: string; pt: string }> = {
  live: { en: "Live", pt: "Ativo" },
  progress: { en: "In progress", pt: "Em curso" },
  idea: { en: "Idea", pt: "Ideia" },
};

function Card({ item, n, wide }: { item: LabItem; n: number; wide?: boolean }) {
  const inner = (
    <>
      <span className="label flex justify-between gap-4">
        <span>
          {String(n).padStart(2, "0")} · <T en={STATUS[item.status].en} pt={STATUS[item.status].pt} />
        </span>
        <span>{item.tech}</span>
      </span>
      {item.id === "bookshelf" && (
        <span aria-hidden="true" className="flex h-24 items-end gap-1" style={{ borderBottom: "8px solid #3b2c20" }}>
          {[84, 72, 96, 78, 90, 70, 88, 80].map((h, i) => (
            <i
              key={i}
              className="bar rounded-sm"
              style={{
                width: [20, 14, 26, 16, 20, 12, 22, 16][i],
                height: h,
                background: ["#7a2e22", "#c9a24a", "#24324a", "#e6dcc6", "#5c6b4a", "#a7552f", "#1f3b2d", "#7a2e22"][i],
                animationDelay: `${0.2 + i * 0.05}s`,
              }}
            />
          ))}
        </span>
      )}
      <span className="flex flex-col gap-1">
        <span className={`title ${wide ? "title--lg" : ""}`}>
          <T en={item.title.en} pt={item.title.pt} />
        </span>
        <span className="muted text-[15px] leading-normal">
          <T en={item.blurb.en} pt={item.blurb.pt} />
        </span>
      </span>
    </>
  );

  const cls = `tile ${wide ? "span-2" : ""}`;
  if (!item.href) return <div className={cls}>{inner}</div>;
  if (item.external) return <a href={withBase(item.href)} className={cls}>{inner}</a>;
  return <Link href={item.href} className={cls}>{inner}</Link>;
}

export default function LabPage() {
  return (
    <div className="page">
      <div className="bento bento--tall stagger">
        <section className="tile tile--lg tile--inv span-2">
          <h1 className="h1">Lab</h1>
          <p className="lead max-w-[520px]" style={{ color: "inherit", opacity: 0.9 }}>
            <T
              en="Small web experiments, designed and built with AI. Each one ships with how it was made: the model, the prompts, and what went wrong."
              pt="Pequenas experiências web, desenhadas e construídas com IA. Cada uma vem com a forma como foi feita: o modelo, os prompts e o que correu mal."
            />
          </p>
        </section>

        {LAB.map((item, i) => (
          <Card key={item.id} item={item} n={i + 1} wide={item.id === "bookshelf" || item.id === "redesign"} />
        ))}

        <div className="tile tile--dashed span-2">
          <span className="title">
            <T en={`Experiment ${String(LAB.length + 1).padStart(2, "0")} goes here.`} pt={`A experiência ${String(LAB.length + 1).padStart(2, "0")} vem aqui.`} />
          </span>
          <span className="muted text-[15px] leading-normal">
            <T
              en="Have an idea for something worth building with AI? I read every suggestion."
              pt="Tens uma ideia de algo que valha a pena construir com IA? Leio todas as sugestões."
            />
          </span>
          <a href="https://x.com/JDanielAraujo" target="_blank" rel="noopener noreferrer" className="btn">
            <T en="Suggest an experiment" pt="Sugerir uma experiência" />
          </a>
        </div>
      </div>
    </div>
  );
}
