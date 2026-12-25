import Link from "next/link";
import { AskEssays } from "@/components/ask-essays";
import { DrumPads } from "@/components/drum-pads";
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

/** A full-width tile the visitor can use on the spot. */
function PlayTile({ item, n }: { item: LabItem; n: number }) {
  return (
    <section id={item.id} aria-labelledby={`lab-${item.id}`} className="tile tile--lg span-all lab-play scroll-mt-28">
      <div className="lab-play__head">
        <span className="label flex w-full justify-between gap-4">
          <span>{String(n).padStart(2, "0")}</span>
          <span>{item.tech}</span>
        </span>
        <h2 id={`lab-${item.id}`} className="title title--lg">{item.title.en}</h2>
        {item.inline === "ask" && (
          <p className="muted m-0">
            Passages from the essays, word for word. The search runs in your browser, so your question isn’t sent anywhere.
          </p>
        )}
        {item.inline === "drum" && (
          <p className="muted m-0">
            R is the right hand, L is the left. Press Play, then tap the pads in time with the pattern
            <span className="drum-keys">, or use F and J on the keyboard</span>.
          </p>
        )}
      </div>
      {item.inline === "ask" ? <AskEssays /> : <DrumPads />}
      {item.offsite && (
        <a href={item.href} target="_blank" rel="noopener noreferrer" className="btn lab-play__link">
          Open the app <span aria-hidden="true">↗</span>
        </a>
      )}
    </section>
  );
}

function Card({ item, n }: { item: LabItem; n: number }) {
  const cls = "tile span-2";
  const inner = (
    <>
      <span className="label flex justify-between gap-4">
        <span>{String(n).padStart(2, "0")}</span>
        <span>{item.tech}</span>
      </span>
      {item.id === "wine-radar" && (
        // radar.wine's header logo (white); --logo-filter turns it dark in light mode
        // eslint-disable-next-line @next/next/no-img-element
        <img src={withBase("/lab/wine-radar.webp")} alt="" width={197} height={72} className="h-[72px] w-auto self-start" style={{ filter: "var(--logo-filter)" }} />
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

        {LAB.map((item, i) =>
          item.inline ? <PlayTile key={item.id} item={item} n={i + 1} /> : <Card key={item.id} item={item} n={i + 1} />,
        )}
      </div>
    </div>
  );
}
