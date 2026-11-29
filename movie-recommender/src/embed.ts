import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { generateEmbeddings } from "./model";
import type { Movie, MovieWithEmbedding } from "./types";

export const MOVIES_PATH = join(__dirname, "movies.json");
export const EMBEDDINGS_PATH = join(__dirname, "moviesWithEmbeddings.json");

export async function embedMovies() {
  const movies: Movie[] = JSON.parse(readFileSync(MOVIES_PATH, "utf-8"));
  // Embed title + description together so both influence the match
  const embeddings = await generateEmbeddings(movies.map((m) => `${m.title}. ${m.description}`));
  const data: MovieWithEmbedding[] = movies.map((m, i) => ({ ...m, embedding: embeddings[i] }));
  writeFileSync(EMBEDDINGS_PATH, JSON.stringify(data));
  console.log(`Embedded ${data.length} movies -> ${EMBEDDINGS_PATH}`);
  return data;
}

if (require.main === module) embedMovies();
