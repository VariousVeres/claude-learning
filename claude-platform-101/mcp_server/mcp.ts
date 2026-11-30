import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const token = process.env.GITHUB_MCP_TOKEN;
if (!token) throw new Error("GITHUB_MCP_TOKEN is not set");

const response = await client.beta.messages.create({
  model: "claude-haiku-5-5",
  max_tokens: 2048,
  messages: [{ role: "user", content: "List my GitHub repositories and the open issues in each." }],
  mcp_servers: [
    {
      type: "url",
      url: "https://api.githubcopilot.com/mcp/",
      name: "github",
      authorization_token: token,
    },
  ],
  tools: [{
      type: "mcp_toolset",
      mcp_server_name: "github",
      // Усі тули сервера вимкнені за замовчуванням (режим allowlist)
      default_config: { enabled: false },
      // Вмикаємо лише ті, що треба, ключ = назва тули на сервері
      configs: {
      search_repositories: { enabled: true },
      },
  }],
  betas: ["mcp-client-2025-11-20"],
});

console.log("------------\n Stop reason:", response.stop_reason +"\n------------")

console.log("*** Response ass array ***\n",JSON.stringify(response.content, null, 2)+"\n");

for (const block of response.content) {
  if (block.type === "mcp_tool_use") console.log(`MCP call: ${block.name}`, JSON.stringify(block.input));
  else if (block.type === "text") console.log(block.text);
}