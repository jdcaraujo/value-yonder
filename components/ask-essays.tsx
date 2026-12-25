"use client";

import { useRef, useState, type FormEvent } from "react";
import { withBase } from "@/lib/base-path";
import { track } from "@/lib/track";
import { AskSearch, type AskHit, type AskIndex } from "@/lib/ask-search";

const EXAMPLES = ["How do we learn?", "What are economists for?", "How should I price my product?"];

type State = { status: "idle" | "loading" | "failed" } | { status: "done"; question: string; hits: AskHit[]; index: AskIndex };

let engine: Promise<{ search: AskSearch; index: AskIndex }> | null = null;

/** Word vectors + essay index (about 3 MB), fetched once, on the first sign of interest. */
function load() {
  engine ??= (async () => {
    const get = async (path: string) => {
      const res = await fetch(withBase(path));
      if (!res.ok) throw new Error(`${path}: ${res.status}`);
      return res;
    };
    const [index, words, table] = await Promise.all([
      get("/lab/essays.json").then((r) => r.json() as Promise<AskIndex>),
      get("/ask/words.txt").then((r) => r.text()),
      get("/ask/words.bin").then((r) => r.arrayBuffer()),
    ]);
    const model = { dim: index.dim, vocab: new Map(words.split("\n").map((w, i) => [w, i])), table: new Int8Array(table) };
    const vectors = Int8Array.from(atob(index.vectors), (c) => c.charCodeAt(0));
    return { search: new AskSearch(index, model, vectors), index };
  })().catch((err) => {
    engine = null; // let the next try fetch again
    throw err;
  });
  return engine;
}

/** Opens the essay at the sentence, highlighted by browsers that support text fragments. */
function linkTo(href: string, sentence: string) {
  const enc = (words: string[]) => encodeURIComponent(words.join(" ")).replace(/-/g, "%2D");
  const words = sentence.split(" ");
  const target = words.length > 10 ? `${enc(words.slice(0, 5))},${enc(words.slice(-4))}` : enc(words);
  return `${withBase(href)}/#:~:text=${target}`;
}

export function AskEssays() {
  const [question, setQuestion] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });
  const latest = useRef(0);

  async function ask(text: string, example = false) {
    const q = text.trim();
    if (!q) return;
    const id = ++latest.current;
    setState((s) => (s.status === "done" ? s : { status: "loading" }));
    try {
      const { search, index } = await load();
      if (id !== latest.current) return;
      const hits = search.search(q);
      setState({ status: "done", question: q, hits, index });
      // That a question was asked and how many essays matched; never the question or the essays
      track("essays asked", { results: hits.length, found: hits.length > 0, example });
    } catch {
      if (id === latest.current) setState({ status: "failed" });
    }
  }

  const warmUp = () => void load().catch(() => {});

  return (
    // ph-no-capture: what people ask stays out of the site's analytics
    <div className="ask ph-no-capture" data-answered={state.status === "done" || undefined}>
      <form
        className="ask-form"
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          // Close the phone keyboard so the answer shows
          if (window.matchMedia("(hover: none)").matches) (document.activeElement as HTMLElement | null)?.blur();
          void ask(question);
        }}
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onFocus={warmUp}
          placeholder="Ask a question"
          aria-label="Ask a question"
          maxLength={200}
          enterKeyHint="search"
          autoComplete="off"
        />
        <button type="submit" className="btn btn--primary">Ask</button>
      </form>

      <div className="ask-examples flex flex-wrap gap-2">
        {EXAMPLES.map((q) => (
          <button
            key={q}
            type="button"
            className="chip"
            onPointerEnter={warmUp}
            onClick={() => {
              setQuestion(q);
              void ask(q, true);
            }}
          >
            {q}
          </button>
        ))}
      </div>

      <div aria-live="polite" aria-busy={state.status === "loading"}>
        {state.status === "loading" && (
          <div className="ask-results">
            <span className="sr-only">Searching the essays</span>
            {[0, 1].map((i) => (
              <div key={i} className="ask-hit" aria-hidden="true">
                <span className="ask-bone w-1/3" />
                <span className="ask-bone" />
                <span className="ask-bone w-4/5" />
              </div>
            ))}
          </div>
        )}
        {state.status === "failed" && <p className="m-0">The essays didn’t load. Check your connection and ask again.</p>}
        {state.status === "done" && state.hits.length === 0 && (
          <p className="m-0">Nothing in the essays about “{state.question}”.</p>
        )}
        {state.status === "done" && state.hits.length > 0 && (
          <ol className="ask-results">
            {state.hits.map(({ passage, best }) => {
              const essay = state.index.essays[passage.e];
              return (
                <li key={passage.e} className="ask-hit">
                  <a href={linkTo(essay.href, passage.s[best])} className="ask-hit__essay">
                    {essay.title} <span className="muted font-normal">{passage.h ? `${passage.h} · ` : ""}{essay.year}</span>
                  </a>
                  <p className="ask-hit__text">
                    {passage.s.map((s, i) => (
                      <span key={i}>{i === best ? <mark>{s}</mark> : s} </span>
                    ))}
                  </p>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
}
