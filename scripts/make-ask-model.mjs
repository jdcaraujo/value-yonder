// Builds the word vectors for /lab/ask (public/ask/words.bin + words.txt).
// Source: minishlab/potion-base-4M on Hugging Face (MIT). Run once; only needed again to change model.
//   node scripts/make-ask-model.mjs
import fs from "node:fs";

const REPO = "https://huggingface.co/minishlab/potion-base-4M/resolve/main";
const OUT = "public/ask";

const get = async (file) => {
  const res = await fetch(`${REPO}/${file}`);
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
};

const [weights, tokenizer] = await Promise.all([get("model.safetensors"), get("tokenizer.json")]);

// safetensors: 8-byte header length, JSON header, raw float32
const headerLen = Number(weights.readBigUInt64LE(0));
const { embeddings } = JSON.parse(weights.subarray(8, 8 + headerLen));
const [rows, dim] = embeddings.shape;
const start = 8 + headerLen + embeddings.data_offsets[0];
const floats = new Float32Array(weights.buffer.slice(weights.byteOffset + start, weights.byteOffset + start + rows * dim * 4));

// Keep Latin word pieces, digits and ASCII punctuation; other scripts never match these essays.
const words = Object.entries(JSON.parse(tokenizer).model.vocab).filter(([w]) => /^(##)?([a-z0-9]+|[!-/:-@[-`{-~])$/.test(w));

let max = 0;
for (const [, id] of words) for (let i = 0; i < dim; i++) max = Math.max(max, Math.abs(floats[id * dim + i]));
const table = new Int8Array(words.length * dim);
words.forEach(([, id], row) => {
  for (let i = 0; i < dim; i++) table[row * dim + i] = Math.round((floats[id * dim + i] / max) * 127);
});

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(`${OUT}/words.bin`, table);
fs.writeFileSync(`${OUT}/words.txt`, words.map(([w]) => w).join("\n"));
console.log(`${words.length} words × ${dim}, ${(table.length / 1e6).toFixed(1)} MB`);
