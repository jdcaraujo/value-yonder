import Link from "next/link";
import { T } from "@/components/t";
import { LAB, type LabItem } from "@/lib/site";
import { withBase } from "@/lib/base-path";
import { buildMetadata } from "@/lib/seo";

// Daniel's own words for what the Lab is (from his redesign brief).
const INTRO = {
  en: "A place to experiment with AI to build and craft beautiful web experiences.",
  pt: "Um lugar para experimentar com IA, a construir e a criar experiências web bonitas.",
};

export const metadata = buildMetadata({
  title: "Lab — Value Yonder",
  description: INTRO.en,
  path: "/lab",
});

function Card({ item, n }: { item: LabItem; n: number }) {
  const inner = (
    <>
      <span className="label flex justify-between gap-4">
        <span>{String(n).padStart(2, "0")}</span>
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
      <span className="title title--lg">
        <T en={item.title.en} pt={item.title.pt} />
      </span>
    </>
  );

  if (item.external) return <a href={withBase(item.href)} className="tile span-2">{inner}</a>;
  return <Link href={item.href} className="tile span-2">{inner}</Link>;
}

export default function LabPage() {
  return (
    <div className="page">
      <div className="bento bento--tall stagger">
        <section className="tile tile--lg tile--inv span-2">
          <h1 className="h1">Lab</h1>
          <p className="lead max-w-[520px]" style={{ color: "inherit", opacity: 0.9 }}>
            <T en={INTRO.en} pt={INTRO.pt} />
          </p>
        </section>

        {LAB.map((item, i) => (
          <Card key={item.id} item={item} n={i + 1} />
        ))}
      </div>
    </div>
  );
}
