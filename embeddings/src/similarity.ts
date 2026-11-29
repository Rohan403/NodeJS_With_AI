import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { DataWithEmbeddings } from "./data";

function loadEmbeddings(): DataWithEmbeddings[] {
  return JSON.parse(readFileSync(join(__dirname, "dataWithEmbeddings.json"), "utf-8"));
}

function dotProduct(a: number[], b: number[]) {
  return a.reduce((sum, v, i) => sum + v * b[i], 0);
}

// Cosine similarity: 1 = same meaning, ~0 = unrelated
function cosineSimilarity(a: number[], b: number[]) {
  return dotProduct(a, b) / (Math.sqrt(dotProduct(a, a)) * Math.sqrt(dotProduct(b, b)));
}

function findMostSimilar(word: string, data: DataWithEmbeddings[], topK = 5) {
  const target = data.find((d) => d.input.toLowerCase() === word.toLowerCase());
  if (!target) throw new Error(`"${word}" not found in dataWithEmbeddings.json`);
  return data
    .filter((d) => d !== target)
    .map((d) => ({ input: d.input, similarity: cosineSimilarity(target.embedding, d.embedding) }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK);
}

const data = loadEmbeddings();
for (const word of process.argv.slice(2).length ? process.argv.slice(2) : ["Cat", "Rose", "Bee"]) {
  console.log(`\nMost similar to "${word}":`);
  console.table(findMostSimilar(word, data));
}
