import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getAllEssays, getThoughts, ESSAY_SECTIONS } from "@/lib/content";
import { formatDate } from "@/lib/site";

export const dynamic = "force-static";
export const dynamicParams = false;

// One share image per essay and thought: /og/<section>/<slug>.png
// (section is an essay section or "thoughts"). Route handler, like /og.png,
// so the static export writes real .png files.

type Item = { section: string; slug: string; title: string; date: string; readingTime: number; kicker: string };

function items(): Item[] {
  return [
    ...getAllEssays().map((e) => ({
      section: e.section,
      slug: e.slug,
      title: e.title,
      date: e.date,
      readingTime: e.readingTime,
      kicker: ESSAY_SECTIONS.find((s) => s.slug === e.section)?.label ?? e.section,
    })),
    ...getThoughts().map((t) => ({ section: "thoughts", slug: t.slug, title: t.title, date: t.date, readingTime: t.readingTime, kicker: "Thought" })),
  ];
}

export function generateStaticParams() {
  return items().map((i) => ({ section: i.section, file: `${i.slug}.png` }));
}

const font = (f: string) => fs.readFileSync(path.join(process.cwd(), "assets/fonts", f));

// Fixed pseudo-random stars so every build renders the same image.
const stars = Array.from({ length: 70 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  return { left: r(1) * 1200, top: r(2) * 630, size: r(3) > 0.92 ? 4 : r(3) > 0.6 ? 3 : 2, o: 0.25 + r(4) * 0.6 };
});

export async function GET(_req: Request, { params }: { params: Promise<{ section: string; file: string }> }) {
  const { section, file } = await params;
  const item = items().find((i) => i.section === section && `${i.slug}.png` === file);
  if (!item) return new Response("Not found", { status: 404 });

  const size = item.title.length <= 22 ? 96 : item.title.length <= 44 ? 80 : 64;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 88px",
          background: "linear-gradient(160deg, #06070d 0%, #0a0b15 55%, #06070e 100%)",
          position: "relative",
          fontFamily: "Inter",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            // Full-frame layer: a smaller box clips the glow into a visible rectangle.
            background: "radial-gradient(circle at 85% 5%, rgba(6,182,212,0.22) 0%, rgba(6,182,212,0) 45%)",
          }}
        />
        {stars.map((s, i) => (
          <div
            key={i}
            style={{ position: "absolute", left: s.left, top: s.top, width: s.size, height: s.size, borderRadius: s.size, background: "#fff", opacity: s.o }}
          />
        ))}
        {/* A shooting star, like the site's dark mode */}
        <div
          style={{
            position: "absolute",
            top: 120,
            right: 150,
            width: 260,
            height: 3,
            borderRadius: 2,
            transform: "rotate(-32deg)",
            background: "linear-gradient(90deg, rgba(255,255,255,0.95), rgba(165,243,252,0))",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 26, letterSpacing: 4, textTransform: "uppercase", color: "#67e8f9" }}>
          <div style={{ width: 12, height: 12, borderRadius: 6, background: "#22d3ee" }} />
          {`Value Yonder · ${item.kicker}`}
        </div>

        <div style={{ display: "flex", fontFamily: "Bricolage", fontSize: size, lineHeight: 1.02, letterSpacing: -2, color: "#fafaf9", maxWidth: 1000 }}>
          {item.title}
        </div>

        <div style={{ display: "flex", fontSize: 28, color: "#a1a1aa" }}>
          {`Daniel Araújo · ${formatDate(item.date, { year: "numeric", month: "long", day: "numeric" })} · ${item.readingTime} min read`}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Bricolage", data: font("bricolage-600.ttf"), weight: 600, style: "normal" },
        { name: "Inter", data: font("inter-500.ttf"), weight: 500, style: "normal" },
      ],
    }
  );
}
