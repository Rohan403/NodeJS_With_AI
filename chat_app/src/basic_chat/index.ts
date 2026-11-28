import { OpenAI } from "openai/client.js";
import { encoding_for_model } from "tiktoken";

const openAi = new OpenAI();
const encoder = encoding_for_model("gpt-5-nano");
const MAX_TOKENS = 700;

const content: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
  {
    role: "system",
    content: "You are a helpful chatbot",
  },
];

async function createChatCompletion() {
  const response = await openAi.chat.completions.create({
    model: "gpt-6-luna",
    messages: content,
  });
  const responseMessage = response.choices[0].message;
  content.push({
    role: "assistant",
    content: responseMessage.content,
  });
  if (response.usage && response.usage.total_tokens > MAX_TOKENS) {
    deleteOlderMessages();
  }
  console.log(`${response.choices[0].message.role}: ${response.choices[0].message.content}`);
}

process.stdin.addListener("data", async function (input) {
  const userInput = input.toString().trim();
  content.push({
    role: "user",
    content: userInput,
  });
  await createChatCompletion();
});

function deleteOlderMessages() {
  let contentLength = getContextLength();
  while (contentLength > MAX_TOKENS) {
    for (let i = 0; i < content.length; i++) {
      const message = content[i];
      if (message.role != "system") {
        content.splice(i, 1);
        contentLength = getContextLength();
        console.log("New context length: " + contentLength);
        break;
      }
    }
  }
}
function getContextLength() {
  let length = 0;
  content.forEach((message) => {
    if (typeof message.content == "string") {
      length += encoder.encode(message.content).length;
    } else if (Array.isArray(message.content)) {
      message.content.forEach((messageContent) => {
        if (messageContent.type == "text") {
          length += encoder.encode(messageContent.text).length;
        }
      });
    }
  });
  return length;
}
