import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();
const messages: Anthropic.MessageParam[] = [];

function addUserMessage(message: string) {
  messages.push({ role: "user", content: message });
}

function addAssistantMessage(message: string) {
  messages.push({ role: "assistant", content: message });
}

async function main() {
  // Крок 1: перше питання
  addUserMessage("Who is Snoop dog? Tell me in one sentence");

  const response1 = await client.messages.create({
    model: "claude-haiku-5-5",
    max_tokens: 100,
    output_config: { effort: "low" },
    messages: messages,
  });

  let answer1 = "";
  for (const b of response1.content) {
    if (b.type === "text") {
      answer1 += b.text;
    }
  }
  console.log("Answer 1: \n"+answer1);

  // Крок 2: зберігаємо відповідь моделі в історію
  addAssistantMessage("Answer 1 "+answer1);

  // Крок 3: друге питання, яке залежить від першого
  addUserMessage("Repeat your previous answer word for word");

  const response2 = await client.messages.create({
    model: "claude-haiku-5-5",
    max_tokens: 1000,
    output_config: { effort: "low" },
    messages: messages,
  });

  let answer2 = "";
  for (const b of response2.content) {
    if (b.type === "text") {
      answer2 += b.text;
    }
  }
  console.log("Answer 2:\n"+answer2);
}

main();