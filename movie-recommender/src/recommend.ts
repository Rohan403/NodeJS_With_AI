import { existsSync, readFileSync, statSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { generateEmbeddings, cosineSimilarity } from "./model";
import { embedMovies, EMBEDDINGS_PATH, MOVIES_PATH } from "./embed";
import type { MovieWithEmbedding } from "./types";

const TOP_K = 5;

async function loadMovies(): Promise<MovieWithEmbedding[]> {
  // Re-embed if the cache is missing or movies.json was edited since
  const stale =
    !existsSync(EMBEDDINGS_PATH) ||
    statSync(MOVIES_PATH).mtimeMs > statSync(EMBEDDINGS_PATH).mtimeMs;
  if (stale) return embedMovies();
  return JSON.parse(readFileSync(EMBEDDINGS_PATH, "utf-8"));
}

async function recommend(preferences: string, movies: MovieWithEmbedding[], topK = TOP_K) {
  const [query] = await generateEmbeddings(preferences);
  return movies
    .map((m) => ({ title: m.title, description: m.description, score: cosineSimilarity(query, m.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

function printResults(results: Awaited<ReturnType<typeof recommend>>) {
  console.log("\nRecommended for you:\n");
  results.forEach((r, i) => {
    console.log(`${i + 1}. ${r.title}  (match ${(r.score * 100).toFixed(0)}%)`);
    console.log(`   ${r.description}\n`);
  });
}

async function main() {
  const movies = await loadMovies();

  // One-shot mode: npm run dev -- "funny animated movie for kids"
  const argQuery = process.argv.slice(2).join(" ").trim();
  if (argQuery) return printResults(await recommend(argQuery, movies));

  // Interactive mode
  const rl = createInterface({ input: stdin, output: stdout });
  console.log(`Movie Recommender: ${movies.length} movies loaded.`);
  console.log(`Describe what you feel like watching (e.g. "scary movie with ghosts"). Empty line to quit.`);
  try {
    while (true) {
      const prefs = (await rl.question("\nYour preferences > ")).trim();
      if (!prefs) break;
      printResults(await recommend(prefs, movies));
    }
  } catch (err) {
    // Ctrl+C rejects the pending question with an AbortError: treat it as a normal exit
    if ((err as Error).name !== "AbortError") throw err;
  } finally {
    rl.close();
    console.log("\nGoodbye!");
  }
}

main();
