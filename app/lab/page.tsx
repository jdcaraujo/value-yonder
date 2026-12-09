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

function Card({ item, n, wide }: { item: LabItem; n: number; wide?: boolean }) {
  // An odd last tile spans the row, like on Seeing.
  const cls = `tile ${wide ? "span-all" : "span-2"}`;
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
      {item.id === "wine-radar" && (
        // A radar scope: rings, a sweep and a few blips.
        <svg aria-hidden="true" viewBox="0 0 96 96" className="h-24 w-24" fill="none" stroke="currentColor" style={{ color: "var(--color-muted)" }}>
          <circle cx="48" cy="48" r="46" strokeWidth="1.5" />
          <circle cx="48" cy="48" r="30" strokeWidth="1" opacity=".6" />
          <circle cx="48" cy="48" r="14" strokeWidth="1" opacity=".6" />
          <path d="M48 48 L80 15" strokeWidth="2" strokeLinecap="round" />
          <circle cx="66" cy="34" r="3.5" fill="#7a2e22" stroke="none" />
          <circle cx="30" cy="62" r="3" fill="#c9a24a" stroke="none" />
          <circle cx="62" cy="70" r="2.5" fill="#7a2e22" stroke="none" />
        </svg>
      )}
      <span className="title title--lg">
        <T en={item.title.en} pt={item.title.pt} />
        {item.offsite && <span aria-hidden="true"> ↗</span>}
      </span>
    </>
  );

  if (item.offsite)
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" className={cls}>
        {inner}
      </a>
    );
  if (item.external) return <a href={withBase(item.href)} className={cls}>{inner}</a>;
  return <Link href={item.href} className={cls}>{inner}</Link>;
}

export default function LabPage() {
  return (
    <div className="page">
      <div className="bento stagger">
        <section className="tile tile--lg tile--inv span-2">
          <h1 className="h1">Lab</h1>
          <p className="lead max-w-[520px]" style={{ color: "inherit", opacity: 0.9 }}>
            <T en={INTRO.en} pt={INTRO.pt} />
          </p>
        </section>

        {LAB.map((item, i) => (
          <Card key={item.id} item={item} n={i + 1} wide={i === LAB.length - 1 && LAB.length % 2 === 0} />
        ))}
      </div>
    </div>
  );
}
