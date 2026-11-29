import { pipeline } from "@huggingface/transformers";

// Local embedding model (downloads once, ~23MB, then cached). No API key needed.
const extractorPromise = pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");

export async function generateEmbeddings(input: string | string[]): Promise<number[][]> {
  const extractor = await extractorPromise;
  const output = await extractor(input, { pooling: "mean", normalize: true });
  return output.tolist() as number[][];
}

// Vectors are normalized, so cosine similarity is just the dot product
export function cosineSimilarity(a: number[], b: number[]) {
  let dot = 0;
  for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
  return dot;
}
