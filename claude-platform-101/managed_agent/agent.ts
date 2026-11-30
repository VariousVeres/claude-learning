import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// Крок 1 (один раз): агент = модель + системний промпт + тули.
// Відправляєм в Anthropic опис агента (лише раз), а той зберігає його у твоєму акаунті й повертає agent.id
const agent = await client.beta.agents.create({
  name: "Line Counter",
  model: "claude-haiku-5-5",  
  system: "You are a helpful agent that completes small file tasks.",
  tools: [
    {
      // Вбудовані тули: bash, читання/запис файлів. Виконуються в хмарному контейнері.
      type: "agent_toolset_20260401",
      default_config: { enabled: true, permission_policy: { type: "always_ask" } },
      // Інтернет цьому агенту не потрібен
      configs: [
        { name: "web_fetch", enabled: false },
        { name: "web_search", enabled: false },
      ],
    },
  ],
  
});

// Скопіюй цей ID у session.ts
console.log("AGENT_ID =", agent.id);
