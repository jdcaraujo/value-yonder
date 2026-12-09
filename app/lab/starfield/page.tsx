import Link from "next/link";
import { SpaceBackground } from "@/components/space-background";
import { T } from "@/components/t";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Starfield — Value Yonder Lab",
  description: "The old Value Yonder homepage sky, kept as a Lab experiment.",
  path: "/lab/starfield",
});

export default function StarfieldPage() {
  return (
    <div className="page" style={{ minHeight: "70vh" }}>
      <SpaceBackground />
      <section className="tile glass tile--lg max-w-xl" style={{ background: "var(--glass-bg)" }}>
        <span className="label">Lab · 02 · Canvas</span>
        <h1 className="h1">
          <T en="Starfield" pt="Céu estrelado" />
        </h1>
        <p className="lead">
          <T
            en="The sky from the old homepage: a canvas of stars with the odd shooting star. Wait a few seconds."
            pt="O céu da antiga página inicial: um canvas de estrelas com uma ou outra estrela cadente. Espera uns segundos."
          />
        </p>
        <Link href="/lab" className="btn self-start">
          ← <T en="Back to the Lab" pt="Voltar ao Lab" />
        </Link>
      </section>
    </div>
  );
}
