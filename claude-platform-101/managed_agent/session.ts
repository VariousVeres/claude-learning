import Anthropic from "@anthropic-ai/sdk";
import readline from "node:readline/promises";

const client = new Anthropic();

// Встав сюди ID, які надрукували agent.ts і environment.ts
const AGENT_ID = "agent_01JJRZNdibxqfm4KZUQNDeTy";
const ENVIRONMENT_ID = "env_01FKRvGH7dbgvDjPDqcJbUYA";

// Крок 3 (кожен запуск): сесія = один запуск агента у свіжому контейнері. 
// Anthropic піднімає новий контейнер за конфігом середовища і "садить" туди агента. З цього моменту рахується час сесії.
// Сесія = агент + середовище, запущені разом
const session = await client.beta.sessions.create({
  agent: AGENT_ID,
  environment_id: ENVIRONMENT_ID,
});
console.log(`Trace: https://platform.claude.com/workspaces/default/sessions/${session.id}\n`);

// Спершу відкриваємо стрім подій, підписуємся на вихідні події. Потім вже дамо задачу
const stream = await client.beta.sessions.events.stream(session.id);

// 1) Описуємо вхідну подію user.message: це задача, "що зробити".
// 2) events.send() одразу відправляє її HTTP-запитом у сесію на сервері Anthropic.
//    Щойно сервер її прийняв, агент (модель) починає працювати в хмарному контейнері.
// Як саме виконати задачу (які тули, в якому порядку, скільки разів), агент вирішує сам.
await client.beta.sessions.events.send(session.id, { 
  events: [
    {
      type: "user.message",
      content: [
        {
          type: "text",
          text: "Create a file numbers.txt with the numbers 1 to 25, one per line, then count its lines with wc -l and tell me the result.",
        },
      ],
    },
  ],
});

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

// Цикл агента крутиться на боці Anthropic, ми лише читаємо події
for await (const event of stream) {
  //Якщо вихідна подія це меседж
  if (event.type === "agent.message") {
    for (const block of event.content) {
      //Виводимо текст який віддала модель
      if (block.type === "text") console.log("ТЕКСТ блоку вихідної події: "+block.text);
    }
  }
  //Якщо вихідна подія це тул юз
  if (event.type === "agent.tool_use") {
    //Виводимо назву тули та її вхідні параметри (input)
    console.log(`ТУЛ ЮЗ блоку вихідної події: Назва події - ${event.name}, Інпут події - ${JSON.stringify(event.input)}`);

  // Якщо агент питає дозволу, питаємо тебе в консолі
  if (event.evaluated_permission === "ask") {
    //Прописуємо питання
    const answer = await rl.question("Allow? (y/n) ");
    //Агент чекає дозволу на цю тулу. Шлемо ще одну вхідну подію user.tool_confirmation:
    //tool_use_id каже, яку саме тулу дозволяємо, result — allow або deny
    await client.beta.sessions.events.send(session.id, {
        events: [
          {
            type: "user.tool_confirmation",
            tool_use_id: event.id,
            result: answer.trim() === "y" ? "allow" : "deny",
          },
        ],
      });
    }

  }

  //Прийшла подія session.status_idle (агент зупинився),
  //і причина не requires_action (він не чекає на наш дозвіл) → агент закінчив задачу, виходимо
  if (event.type === "session.status_idle" && event.stop_reason.type !== "requires_action") break;
  //Сесію зупинено аварійно (помилка, budget тощо) → далі подій не буде, виходимо
  if (event.type === "session.status_terminated") break;
}

rl.close();
