import fs from "node:fs";
import path from "node:path";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import { getAllEssays, getEssayMarkdown, getThoughtMarkdown, getThoughts } from "./content";
import { embed, type AskIndex, type AskModel, type AskPassage } from "./ask-search";

/** Built at build time from every published essay and thought, so new ones are included on their own. */

interface Node {
  type: string;
  value?: string;
  children?: Node[];
}

const MODEL_DIR = path.join(process.cwd(), "public", "ask");

function loadModel(): AskModel {
  const words = fs.readFileSync(path.join(MODEL_DIR, "words.txt"), "utf-8").split("\n");
  const bytes = fs.readFileSync(path.join(MODEL_DIR, "words.bin"));
  return {
    dim: bytes.length / words.length,
    vocab: new Map(words.map((w, i) => [w, i])),
    table: new Int8Array(bytes.buffer, bytes.byteOffset, bytes.length),
  };
}

function plainText(node: Node): string {
  if (node.type === "break") return " ";
  if (node.type === "html") return "";
  return node.value ?? (node.children ?? []).map(plainText).join("");
}

// Source lines and credits, not something to answer with
const CREDIT = /^(links?|via|from|source|quote|posted on|written on|inspired by|by|this is an adapted)\b|^[—–-]/i;

/** Paragraphs and list items. Block quotes, tables and all-italic lines are left out: mostly other people's words. */
function paragraphs(markdown: string): { h?: string; text: string }[] {
  const out: { h?: string; text: string }[] = [];
  let h: string | undefined;
  const walk = (node: Node) => {
    if (node.type === "heading") h = plainText(node).trim() || undefined;
    else if (node.type === "paragraph") {
      const kids = node.children ?? [];
      const text = plainText(node).replace(/\s+/g, " ").trim();
      const quoted = kids.every((k) => k.type === "emphasis" || !plainText(k).trim()) || /^[“"][^”"]*[”"]\.?$/.test(text);
      if (!quoted && !CREDIT.test(text) && text.split(" ").length >= 8) out.push({ h, text });
    } else if (["root", "list", "listItem"].includes(node.type)) node.children?.forEach(walk);
  };
  walk(remark().use(remarkGfm).parse(markdown) as Node);
  return out;
}

export function buildAskIndex(): AskIndex {
  const model = loadModel();
  const splitter = new Intl.Segmenter("en", { granularity: "sentence" });
  const sources = [
    ...getAllEssays().map((e) => ({ title: e.title, date: e.date, href: `/essays/${e.section}/${e.slug}`, md: getEssayMarkdown(e.section, e.slug) })),
    ...getThoughts().map((t) => ({ title: t.title, date: t.date, href: `/thoughts/${t.slug}`, md: getThoughtMarkdown(t.slug) })),
  ];

  const passages: AskPassage[] = sources.flatMap(({ md }, e) =>
    paragraphs(md ?? "").map(({ h, text }) => ({ e, h, s: Array.from(splitter.segment(text), (x) => x.segment.trim()).filter(Boolean) })),
  );
  const rows = [...sources.map((s) => s.title), ...passages.flatMap((p) => p.s)];
  const vectors = new Int8Array(rows.length * model.dim);
  rows.forEach((text, r) => embed(text, model)?.forEach((x, i) => { vectors[r * model.dim + i] = Math.round(x * 127); }));

  return {
    dim: model.dim,
    essays: sources.map(({ title, href, date }) => ({ title, href, year: date.slice(0, 4) })),
    passages,
    vectors: Buffer.from(vectors.buffer).toString("base64"),
  };
}
