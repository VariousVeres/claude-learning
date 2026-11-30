import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// Крок 2 (один раз): середовище = опис контейнера, в якому працює агент. ише конфіг: контейнер ще не створюється
const environment = await client.beta.environments.create({
  name: "line-counter-env",
  config: {
    type: "cloud",
    networking: { type: "limited", allow_package_managers: true },
  },
});

// Скопіюй цей ID у session.ts
console.log("ENVIRONMENT_ID =", environment.id);
