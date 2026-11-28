import OpenAI from "openai";

const openAI = new OpenAI();

function getTime() {
  return "5:45";
}
function getOrderStatus(orderId: string) {
  console.log(`Getting the status of order ${orderId}`);
  const orderAsNumber = parseInt(orderId);
  if (orderAsNumber % 2 === 0) {
    return "IN_PROGRESS";
  }
  return "COMPLETED";
}
async function callOpenAIWithTools() {
  const context: OpenAI.Chat.ChatCompletionMessageParam[] = [
    {
      role: "system",
      content: "You are a helpful assistant that gives information about the time of day and order status",
    },
    {
      role: "user",
      content: "What is the status of order 1235?",
    },
  ];
  const response = await openAI.chat.completions.create({
    model: "gpt-6-luna",
    messages: context,
    reasoning_effort: "none",
    tools: [
      {
        type: "function",
        function: {
          name: "getTime",
          description: "Get the time of day",
        },
      },
      {
        type: "function",
        function: {
          name: "getOrderStatus",
          description: "Returns the status of an order",
          parameters: {
            type: "object",
            properties: {
              orderId: {
                type: "string",
                description: "The id of the order to get the status of",
              },
            },
            required: ["orderId"],
          },
        },
      },
    ],
    tool_choice: "auto",
  });
  const willInvokeFunction = response.choices[0].finish_reason == "tool_calls";
  const toolCall = response.choices[0].message.tool_calls![0];
  if (willInvokeFunction && toolCall.type === "function") {
    const toolName = toolCall.function.name;
    if (toolName === "getTime") {
      const toolResponse = getTime();
      context.push(response.choices[0].message);
      context.push({
        role: "tool",
        content: toolResponse,
        tool_call_id: toolCall.id,
      });
    }
    if (toolName === "getOrderStatus") {
      const rawArguement = toolCall.function.arguments;
      const parsedArguement = JSON.parse(rawArguement);
      const toolResponse = getOrderStatus(parsedArguement.orderId);
      context.push(response.choices[0].message);
      context.push({
        role: "tool",
        content: toolResponse,
        tool_call_id: toolCall.id,
      });
    }
  }
  const secondResponse = await openAI.chat.completions.create({
    model: "gpt-6-luna",
    messages: context,
  });
  console.log(secondResponse.choices[0].message.content);
  //   console.log(response.choices[0].message.content);
}

callOpenAIWithTools();
