import { buildMetadata } from "@/lib/seo";
import { T } from "@/components/t";
import { LiveClock } from "@/components/live-clock";
import { EMAIL, MAILTO } from "@/lib/contact";

export const metadata = buildMetadata({
  title: "About — Value Yonder",
  description: "Principal PM specialising in AI, based in Portugal.",
  path: "/about",
});

type Bi = { en: string; pt: string };

const timeline: { year: Bi; role: Bi; company: string; body: Bi }[] = [
  {
    year: { en: "Today", pt: "Hoje" },
    role: { en: "Principal Product Manager", pt: "Principal Product Manager" },
    company: "Zendesk",
    body: {
      en: "Since March 2025. Leading Admin Copilot — an AI assistant that helps support teams configure and manage Zendesk without needing to become experts in it. The question I keep coming back to: when AI moves from answering questions to executing changes, does it still need a human in the loop — and if so, where exactly?",
      pt: "Desde março de 2025. Lidero o Admin Copilot — um assistente de IA que ajuda equipas de suporte a configurar e gerir o Zendesk sem terem de se tornar especialistas. A pergunta a que volto sempre: quando a IA deixa de responder a perguntas e passa a executar alterações, ainda precisa de um humano no circuito — e, se sim, onde exatamente?",
    },
  },
  {
    year: { en: "2020", pt: "2020" },
    role: { en: "Group Product Manager", pt: "Group Product Manager" },
    company: "OutSystems",
    body: {
      en: "Built a new product line inside a company that had sold the same product for 20 years. Five years learning what that tension actually feels like. 2020–2025.",
      pt: "Construí uma nova linha de produto numa empresa que vendia o mesmo produto há 20 anos. Cinco anos a aprender como essa tensão se sente na prática. 2020–2025.",
    },
  },
  {
    year: { en: "2015", pt: "2015" },
    role: { en: "Co-founder & CEO", pt: "Cofundador e CEO" },
    company: "Attentive",
    body: {
      en: "Conversational AI assistant for enterprise teams. Raised €1.5M, Techstars Boulder, Top 10 B2B Startups in Europe (Wired, twice). Customers across 4 continents. Shut down in 2020 — not out of money, out of energy.",
      pt: "Assistente de IA conversacional para equipas empresariais. Levantámos 1,5 M€, Techstars Boulder, Top 10 startups B2B da Europa (Wired, duas vezes). Clientes em 4 continentes. Fechou em 2020 — não por falta de dinheiro, mas de energia.",
    },
  },
  {
    year: { en: "2012", pt: "2012" },
    role: { en: "Co-founder", pt: "Cofundador" },
    company: "NovaWeb.pt",
    body: {
      en: "Built with Pedro while still at Google. A directory, job board, and news hub for the Portuguese startup ecosystem — launched before the Lisbon scene had a name. 2012–2015.",
      pt: "Criado com o Pedro quando eu ainda estava na Google. Diretório, bolsa de emprego e portal de notícias do ecossistema português de startups — lançado antes de a cena de Lisboa ter nome. 2012–2015.",
    },
  },
  {
    year: { en: "2010", pt: "2010" },
    role: { en: "Analyst", pt: "Analista" },
    company: "Google — Dublin & London",
    body: {
      en: "Nearly five years across three roles. Community management in Dublin, then industry analyst and research lead in London. D3.js, SQL, and the slow realisation that having data and understanding it are very different things. 2010–2015.",
      pt: "Quase cinco anos em três funções. Gestão de comunidade em Dublin, depois analista de indústria e responsável de research em Londres. D3.js, SQL e a lenta descoberta de que ter dados e percebê-los são coisas muito diferentes. 2010–2015.",
    },
  },
];

export default function AboutPage() {
  return (
    <div className="page">
      <div className="bento stagger">
        {/* Intro */}
        <section className="tile tile--lg span-2 span-3 tall-2" style={{ gap: 32 }}>
          <span className="label"><T en="About" pt="Sobre" /></span>
          {/* All About copy is Daniel's own, from the previous site. */}
          <h1 className="h1" style={{ maxWidth: 760 }}>
            <T
              en="I’m a principal product manager specialising in AI, based in Portugal."
              pt="Sou principal product manager especializado em IA, a viver em Portugal."
            />
          </h1>
          <div className="flex flex-col gap-4" style={{ maxWidth: 640 }}>
            <p className="lead">
              <T
                en="Currently at Zendesk, where I lead the Admin Copilot — an AI-powered product that helps support teams configure and manage their operations. It sits at the intersection of LLMs, enterprise workflow, and the messiness of real support organisations."
                pt="Atualmente na Zendesk, onde lidero o Admin Copilot — um produto com IA que ajuda equipas de suporte a configurar e gerir as suas operações. Fica na interseção entre LLMs, fluxos de trabalho empresariais e a desarrumação das organizações de suporte reais."
              />
            </p>
            <p className="lead">
              <T
                en="No ML degree. Product-first, not engineering-first. I care about what AI actually does for people, not what it theoretically could."
                pt="Sem formação em ML. Produto primeiro, não engenharia primeiro. Interessa-me o que a IA faz realmente pelas pessoas, não o que teoricamente poderia fazer."
              />
            </p>
            <p className="lead">
              <T
                en="This site is where I think out loud — about strategy, product, org design, and occasionally what I've learned the hard way."
                pt="Este site é onde penso em voz alta — sobre estratégia, produto, desenho organizacional e, de vez em quando, o que aprendi da maneira mais difícil."
              />
            </p>
            {/* Visible address, for visitors without a mail app set up. */}
            <a className="inline-flex min-h-11 items-center self-start text-base font-semibold underline underline-offset-4" style={{ color: "var(--color-cyan)" }} href={MAILTO}>
              {EMAIL}
            </a>
          </div>
        </section>

        {/* Now */}
        <section className="tile tile--inv">
          <span className="label"><T en="Now" pt="Agora" /></span>
          <div className="flex flex-col gap-2">
            <span className="title">Zendesk · Admin Copilot</span>
            <span className="small muted">
              <T en="Since March 2025" pt="Desde março de 2025" />
            </span>
          </div>
        </section>

        {/* Where */}
        <section className="tile">
          <span className="label flex items-center gap-2">
            <i className="live" aria-hidden /> <T en="Based in" pt="Moro em" />
          </span>
          <div className="flex flex-col gap-2">
            <span className="title">Portugal</span>
            <span className="small muted">
              <T en="Local time" pt="Hora local" /> · <LiveClock />
            </span>
          </div>
        </section>

        {/* Career */}
        <section className="tile tile--lg span-all" style={{ justifyContent: "flex-start", gap: 32 }}>
          <h2 className="title title--lg"><T en="Career" pt="Percurso" /></h2>
          <ol className="m-0 flex list-none flex-col p-0">
            {timeline.map((item) => (
              <li
                key={item.company}
                className="grid gap-2 py-6 md:grid-cols-[96px_240px_1fr] md:gap-8"
                style={{ borderTop: "1px solid var(--chip-border)" }}
              >
                <span className="label pt-1"><T en={item.year.en} pt={item.year.pt} /></span>
                <div className="flex flex-col gap-1">
                  <span className="title title--sm">{item.company}</span>
                  <span className="small muted"><T en={item.role.en} pt={item.role.pt} /></span>
                </div>
                <p className="muted m-0" style={{ lineHeight: 1.6 }}>
                  <T en={item.body.en} pt={item.body.pt} />
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Contact */}
        <section className="tile tile--lg span-all md:flex-row md:items-center" style={{ gap: 24 }}>
          <p className="lead" style={{ maxWidth: 640 }}>
            <T
              en="If you’re working on the org design questions that come with AI — or just want to compare notes — get in touch."
              pt="Se está a trabalhar nas questões de desenho organizacional que vêm com a IA — ou só quer trocar ideias — fale comigo."
            />
          </p>

          <div className="flex flex-wrap gap-2">
            <a className="btn btn--primary" href={MAILTO}>
              <T en="Get in touch" pt="Fale comigo" />
            </a>
            <a className="btn" href="https://www.linkedin.com/in/danielaraujopt/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a className="btn" href="https://x.com/JDanielAraujo" target="_blank" rel="noopener noreferrer">X</a>
            <a className="btn" href="https://app.thestorygraph.com/profile/danielaraujopt" target="_blank" rel="noopener noreferrer">StoryGraph</a>
          </div>
        </section>
      </div>
    </div>
  );
}
