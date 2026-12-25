/**
 * "Ask my essays" search. No AI service: a small table of word vectors
 * (potion-base-4M by minishlab, MIT; scripts/make-ask-model.mjs) turns text into a point, and the closest
 * passages win, helped by plain word matching. The same code runs at build
 * time (to index the essays) and in the visitor's browser (for the question).
 */

export interface AskPassage {
  /** Index into AskIndex.essays */
  e: number;
  /** Heading it sits under, shown with it: it can say whose idea this is ("Tyler Cowen's proposal") */
  h?: string;
  /** The paragraph, split into sentences, verbatim */
  s: string[];
}

export interface AskIndex {
  dim: number;
  essays: { title: string; href: string; year: string }[];
  passages: AskPassage[];
  /** int8 vectors, base64: one per essay title, then one per sentence in passage order */
  vectors: string;
}

export interface AskModel {
  dim: number;
  vocab: Map<string, number>;
  table: Int8Array;
}

export interface AskHit {
  passage: AskPassage;
  /** The sentence closest to the question */
  best: number;
  score: number;
}

// ─── Text to vector ──────────────────────────────────────────────────────────

/** BERT "uncased" word pieces, the split the vectors were trained on. */
export function wordPieces(text: string, vocab: Map<string, number>): number[] {
  const words = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Mn}/gu, "")
    .match(/[\p{L}\p{N}]+|[^\s\p{L}\p{N}]/gu) ?? [];
  const ids: number[] = [];
  for (const word of words) {
    const pieces: number[] = [];
    let start = 0;
    while (start < word.length) {
      let end = word.length;
      let id: number | undefined;
      for (; end > start; end--) {
        id = vocab.get((start ? "##" : "") + word.slice(start, end));
        if (id !== undefined) break;
      }
      if (id === undefined) break;
      pieces.push(id);
      start = end;
    }
    if (start === word.length) ids.push(...pieces); // unknown words are skipped
  }
  return ids;
}

/** Unit-length mean of the word vectors; null when no word is known. */
export function embed(text: string, model: AskModel): Float32Array | null {
  const ids = wordPieces(text, model.vocab);
  if (!ids.length) return null;
  const { dim, table } = model;
  const v = new Float32Array(dim);
  for (const id of ids) for (let i = 0; i < dim; i++) v[i] += table[id * dim + i];
  const norm = Math.hypot(...v);
  if (!norm) return null;
  for (let i = 0; i < dim; i++) v[i] /= norm;
  return v;
}

// ─── Search ──────────────────────────────────────────────────────────────────

const STOP = new Set(
  ("a about an and any are as at be been being but by can could daniel did do does doing for from had has have how i if in into is it its " +
    "just me more most much my no not of on or our out say should so some something such than that the their them then there these they thing " +
    "things think this those to us very was way we were what when where which who whom why will with would you your essay essays write").split(" "),
);

/** Words that carry meaning, lightly stemmed so "teams" finds "team". */
export function keywords(text: string): string[] {
  const words = text.toLowerCase().normalize("NFD").replace(/\p{Mn}/gu, "").match(/[\p{L}\p{N}]+/gu) ?? [];
  return words
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map((w) => w.replace(/ies$/, "y").replace(/(?<=.{2}(s|x|ch|sh))es$/, "").replace(/(?<=.{2}[^su])s$/, "").replace(/(?<=.{3})(ing|ed|e)$/, ""));
}

export class AskSearch {
  private vectors: Int8Array;
  private words: Map<string, number>[];
  private df = new Map<string, number>();
  private avgLen: number;

  private index: AskIndex;
  private model: AskModel;

  constructor(index: AskIndex, model: AskModel, vectors: Int8Array) {
    this.index = index;
    this.model = model;
    this.vectors = vectors;
    // The title counts as part of every passage in its essay
    this.words = index.passages.map((p) => {
      const tf = new Map<string, number>();
      for (const w of keywords(`${index.essays[p.e].title} ${p.s.join(" ")}`)) tf.set(w, (tf.get(w) ?? 0) + 1);
      for (const w of tf.keys()) this.df.set(w, (this.df.get(w) ?? 0) + 1);
      return tf;
    });
    this.avgLen = this.words.reduce((n, tf) => n + sum(tf.values()), 0) / Math.max(1, this.words.length);
  }

  /** Best passage per essay, closest first. Empty when nothing is close. */
  search(question: string, limit = 3): AskHit[] {
    const q = embed(question, this.model);
    if (!q) return [];
    const { dim } = this.model;
    const terms = [...new Set(keywords(question))];
    const N = this.words.length;
    const idf = terms.map((t) => Math.log(1 + (N - (this.df.get(t) ?? 0) + 0.5) / ((this.df.get(t) ?? 0) + 0.5)));
    const idfTotal = sum(idf) || 1;

    const similarity = (row: number) => {
      let dot = 0;
      let norm = 0;
      for (let i = 0; i < dim; i++) {
        const x = this.vectors[row * dim + i];
        dot += x * q[i];
        norm += x * x;
      }
      return norm ? dot / Math.sqrt(norm) : 0;
    };
    const titles = this.index.essays.map((_, i) => similarity(i));

    let row = titles.length;
    const hits = this.index.passages.map((passage, pi): AskHit => {
      let best = 0;
      let top = -1;
      let total = 0;
      passage.s.forEach((text, si) => {
        // A question or a fragment rarely answers anything
        const weak = text.endsWith("?") || text.split(" ").length < 5;
        const sim = similarity(row++) - (weak ? 0.15 : 0);
        total += sim;
        if (sim > top) [top, best] = [sim, si];
      });
      const tf = this.words[pi];
      const len = sum(tf.values());
      const lexical = sum(
        terms.map((t, i) => {
          const f = tf.get(t) ?? 0;
          return (idf[i] * f * 1.6) / (f + 0.6 * (0.6 + 0.4 * (len / this.avgLen)));
        }),
      ) / (idfTotal * 1.6);
      const meaning = 0.75 * top + 0.25 * (total / passage.s.length);
      return { passage, best, score: meaning + 0.35 * lexical + 0.2 * titles[passage.e] };
    });

    const seen = new Set<number>();
    hits.sort((a, b) => b.score - a.score);
    const floor = Math.max(MIN_SCORE, 0.78 * (hits[0]?.score ?? 0));
    return hits
      .filter((h) => h.score >= floor && !seen.has(h.passage.e) && seen.add(h.passage.e))
      .slice(0, limit);
  }
}

/** Below this, say there is nothing on it rather than show a stretch. */
export const MIN_SCORE = 0.5;

function sum(xs: Iterable<number>): number {
  let n = 0;
  for (const x of xs) n += x;
  return n;
}
