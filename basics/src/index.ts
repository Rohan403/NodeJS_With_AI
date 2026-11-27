import { OpenAI } from "openai/client.js";
import { encoding_for_model } from "tiktoken";

const openai = new OpenAI();

async function main() {
  const response = await openai.chat.completions.create({
    model: "gpt-6-luna",
    messages: [
      {
        role: "system",
        content: "Respond like a cool bro",
      },
      {
        role: "user",
        content: "How tall is mount Everest?",
      },
    ],
    max_completion_tokens: 100,
    n: 2,
  });
  console.log("Response>>>>>", response.choices[0].message.content);
  console.log("Response>>>>>", response.choices[1].message.content);
}
function encodePrompts() {
  const prompt = "How are you today?";
  const encoder = encoding_for_model("gpt-5-nano");
  const words = encoder.encode(prompt);
  console.log(words);
}
// encodePrompts();
main();
