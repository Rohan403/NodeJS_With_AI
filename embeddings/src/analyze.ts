import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { DataWithEmbeddings } from "./data";

const data: DataWithEmbeddings[] = JSON.parse(
  readFileSync(join(__dirname, "dataWithEmbeddings.json"), "utf-8")
);

function cosineSimilarity(a: number[], b: number[]) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

const fmt = (x: number) => x.toFixed(3);
// Short labels (S1, S2, ...) keep the matrix readable for long sentences
const label = (i: number) => `S${i + 1}`;

console.log("\n=== Sentences ===");
data.forEach((d, i) => console.log(`${label(i)}: ${d.input}`));

// 1. Full similarity matrix
console.log("\n=== Similarity matrix ===");
const matrix: Record<string, Record<string, string>> = {};
data.forEach((a, i) => {
  matrix[label(i)] = {};
  data.forEach((b, j) => (matrix[label(i)][label(j)] = fmt(cosineSimilarity(a.embedding, b.embedding))));
});
console.table(matrix);

// 2. All unique pairs, ranked
const pairs: { a: string; b: string; similarity: number }[] = [];
for (let i = 0; i < data.length; i++)
  for (let j = i + 1; j < data.length; j++)
    pairs.push({ a: data[i].input, b: data[j].input, similarity: cosineSimilarity(data[i].embedding, data[j].embedding) });
pairs.sort((x, y) => y.similarity - x.similarity);

console.log("\n=== All pairs, most to least similar ===");
console.table(pairs.map((p) => ({ ...p, similarity: fmt(p.similarity) })));

// 3. Nearest neighbour of each sentence
console.log("\n=== Nearest neighbour of each sentence ===");
console.table(
  data.map((d) => {
    const best = data
      .filter((o) => o !== d)
      .map((o) => ({ input: o.input, sim: cosineSimilarity(d.embedding, o.embedding) }))
      .sort((x, y) => y.sim - x.sim)[0];
    return { sentence: d.input, nearest: best.input, similarity: fmt(best.sim) };
  })
);

// 4. Summary stats
const sims = pairs.map((p) => p.similarity);
console.log("\n=== Summary ===");
console.log(`Pairs: ${pairs.length}`);
console.log(`Average similarity: ${fmt(sims.reduce((s, x) => s + x, 0) / sims.length)}`);
console.log(`Max: ${fmt(Math.max(...sims))}  Min: ${fmt(Math.min(...sims))}`);
