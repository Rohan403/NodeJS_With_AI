import { pipeline } from "@huggingface/transformers";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Local embedding model (downloads once, ~23MB, then cached). No API key needed.
const extractorPromise = pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");

export type DataWithEmbeddings = {
  input: string;
  embedding: number[];
};

async function generateEmbeddings(input: string | string[]) {
  const extractor = await extractorPromise;
  const output = await extractor(input, { pooling: "mean", normalize: true });
  return output.tolist() as number[][]; // one 384-dim vector per input
}

function saveDataToJsonFile(data: DataWithEmbeddings[], fileName = "dataWithEmbeddings.json") {
  const filePath = join(__dirname, fileName);
  writeFileSync(filePath, JSON.stringify(data, null, 2));
  console.log(`Saved ${data.length} embeddings to ${filePath}`);
}

async function main() {
  const inputs: string[] = JSON.parse(readFileSync(join(__dirname, "data.json"), "utf-8"));
  const embeddings = await generateEmbeddings(inputs);
  const data: DataWithEmbeddings[] = inputs.map((input, i) => ({
    input,
    embedding: embeddings[i],
  }));
  saveDataToJsonFile(data);
}

main();
